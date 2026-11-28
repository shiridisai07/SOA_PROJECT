package com.evcharging.bookingservice.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.evcharging.bookingservice.client.BillingClient;
import com.evcharging.bookingservice.client.StationClient;
import com.evcharging.bookingservice.client.UserClient;
import com.evcharging.bookingservice.dto.BillDTO;
import com.evcharging.bookingservice.dto.GenerateBillRequest;
import com.evcharging.bookingservice.dto.PowerAllocationRequest;
import com.evcharging.bookingservice.dto.ReservationRequest;
import com.evcharging.bookingservice.dto.StationDTO;
import com.evcharging.bookingservice.dto.TelemetryUpdateRequest;
import com.evcharging.bookingservice.dto.UserDTO;
import com.evcharging.bookingservice.entity.Booking;
import com.evcharging.bookingservice.exception.BadRequestException;
import com.evcharging.bookingservice.exception.ResourceNotFoundException;
import com.evcharging.bookingservice.repository.BookingRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final StationClient stationClient;
    private final UserClient userClient;
    private final BillingClient billingClient;

    public BookingService(
            BookingRepository bookingRepository,
            StationClient stationClient,
            UserClient userClient,
            BillingClient billingClient) {

        this.bookingRepository = bookingRepository;
        this.stationClient = stationClient;
        this.userClient = userClient;
        this.billingClient = billingClient;
    }

    // ==========================================
    // 1. CREATE / RESERVE CHARGING SLOT (With Grid Check)
    // ==========================================
    public Booking reserveSession(ReservationRequest request) {

        if (request.getUserId() == null || request.getStationId() == null) {
            throw new BadRequestException("User ID and Station ID are required for booking");
        }

        // Validate user existence via User Service
        try {
            UserDTO user = userClient.getUserById(request.getUserId());
            if (user == null) {
                throw new ResourceNotFoundException("User not found with ID: " + request.getUserId());
            }
        } catch (Exception e) {
            throw new BadRequestException("Failed to verify user: " + e.getMessage());
        }

        Double powerKw = (request.getRequestedPowerKw() != null && request.getRequestedPowerKw() > 0) 
                ? request.getRequestedPowerKw() : 50.0;

        // Atomically allocate slot and check grid power capacity at Station Service
        try {
            stationClient.allocatePower(request.getStationId(), new PowerAllocationRequest(powerKw));
        } catch (Exception e) {
            throw new BadRequestException("Grid Allocation Failed: " + e.getMessage());
        }

        Booking booking = new Booking(request.getUserId(), request.getStationId(), powerKw);
        return bookingRepository.save(booking);
    }

    // Support legacy createBooking endpoint as well
    public Booking createBooking(Booking booking) {
        ReservationRequest req = new ReservationRequest(
                booking.getUserId(), 
                booking.getStationId(), 
                booking.getRequestedPowerKw() != null ? booking.getRequestedPowerKw() : 50.0
        );
        return reserveSession(req);
    }

    // ==========================================
    // 2. PLUG-IN EVENT (Start Active Charging)
    // ==========================================
    public Booking plugInSession(Long sessionId) {
        Booking session = getBookingById(sessionId);

        if (!"RESERVED".equalsIgnoreCase(session.getStatus())) {
            throw new BadRequestException("Cannot plug-in. Session status is " + session.getStatus() + ". Expected: RESERVED");
        }

        session.setStatus("CHARGING");
        session.setStartTime(LocalDateTime.now());
        session.setCurrentChargingRateKw(session.getRequestedPowerKw());

        return bookingRepository.save(session);
    }

    // ==========================================
    // 3. REAL-TIME ENERGY TELEMETRY UPDATE (kWh, kW, SoC %)
    // ==========================================
    public Booking updateTelemetry(Long sessionId, TelemetryUpdateRequest telemetry) {
        Booking session = getBookingById(sessionId);

        if (!"CHARGING".equalsIgnoreCase(session.getStatus()) && !"PLUGGED_IN".equalsIgnoreCase(session.getStatus())) {
            throw new BadRequestException("Cannot update telemetry for non-active session. Status: " + session.getStatus());
        }

        if (telemetry.getEnergyConsumedKwh() != null) {
            session.setEnergyConsumedKwh(telemetry.getEnergyConsumedKwh());
        }
        if (telemetry.getCurrentChargingRateKw() != null) {
            session.setCurrentChargingRateKw(telemetry.getCurrentChargingRateKw());
        }
        if (telemetry.getBatterySoCPercentage() != null) {
            session.setBatterySoCPercentage(telemetry.getBatterySoCPercentage());
            // If battery is 100% full, auto-complete
            if (telemetry.getBatterySoCPercentage() >= 100.0) {
                return stopSession(sessionId);
            }
        }

        return bookingRepository.save(session);
    }

    // ==========================================
    // 4. UNPLUG / STOP CHARGING SESSION (Release Grid Load & Trigger Billing)
    // ==========================================
    public Booking stopSession(Long sessionId) {
        Booking session = getBookingById(sessionId);

        if ("COMPLETED".equalsIgnoreCase(session.getStatus()) || "CANCELLED".equalsIgnoreCase(session.getStatus())) {
            throw new BadRequestException("Session is already " + session.getStatus());
        }

        LocalDateTime now = LocalDateTime.now();
        session.setEndTime(now);
        session.setStatus("COMPLETED");
        session.setCurrentChargingRateKw(0.0);

        // Calculate duration
        if (session.getStartTime() != null) {
            long minutes = Duration.between(session.getStartTime(), now).toMinutes();
            session.setDurationMinutes(Math.max(1, minutes));
        } else {
            session.setDurationMinutes(1L);
        }

        // If no telemetry kWh was received, simulate realistic consumption: kWh = (kW * durationMinutes / 60)
        if (session.getEnergyConsumedKwh() == null || session.getEnergyConsumedKwh() <= 0.0) {
            double calculatedKwh = (session.getRequestedPowerKw() * session.getDurationMinutes()) / 60.0;
            session.setEnergyConsumedKwh(Math.round(calculatedKwh * 100.0) / 100.0);
        }

        // 1. Atomically release station charger slot and grid power
        try {
            stationClient.releasePower(
                    session.getStationId(), 
                    new PowerAllocationRequest(session.getRequestedPowerKw())
            );
        } catch (Exception e) {
            // Log warning but proceed with billing
        }

        // 2. Fetch station tariff and trigger Dynamic Session Billing
        Double baseRate = 0.25;
        try {
            StationDTO station = stationClient.getStationById(session.getStationId());
            if (station != null && station.getPricePerKwh() != null) {
                baseRate = station.getPricePerKwh();
            }
        } catch (Exception e) {
            // Use default baseRate
        }

        try {
            GenerateBillRequest billReq = new GenerateBillRequest(
                    session.getId(),
                    session.getUserId(),
                    session.getStationId(),
                    session.getEnergyConsumedKwh(),
                    baseRate,
                    false
            );
            BillDTO bill = billingClient.generateBill(billReq);
            if (bill != null) {
                session.setCost(bill.getTotalAmount());
            }
        } catch (Exception e) {
            // Session completed, bill can also be triggered later
            session.setCost(Math.round((session.getEnergyConsumedKwh() * baseRate) * 100.0) / 100.0);
        }

        return bookingRepository.save(session);
    }

    // ==========================================
    // 5. CANCEL RESERVATION (Release Grid Slot)
    // ==========================================
    public Booking cancelBooking(Long id) {
        Booking booking = getBookingById(id);

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            throw new BadRequestException("Booking is already cancelled");
        }

        if ("COMPLETED".equalsIgnoreCase(booking.getStatus())) {
            throw new BadRequestException("Cannot cancel a completed charging session");
        }

        // Atomically release power & charger slot at station
        try {
            stationClient.releasePower(
                    booking.getStationId(), 
                    new PowerAllocationRequest(booking.getRequestedPowerKw())
            );
        } catch (Exception e) {
            // Continue
        }

        booking.setStatus("CANCELLED");
        return bookingRepository.save(booking);
    }

    // ==========================================
    // QUERY METHODS
    // ==========================================

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking/Session not found with ID: " + id));
    }

    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getBookingsByStationId(Long stationId) {
        return bookingRepository.findByStationId(stationId);
    }

    public List<Booking> getActiveSessions() {
        return bookingRepository.findByStatus("CHARGING");
    }

    public Booking updateBookingStatus(Long id, String status) {
        Booking booking = getBookingById(id);
        booking.setStatus(status);
        return bookingRepository.save(booking);
    }
}