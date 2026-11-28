package com.evcharging.reservationservice.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.evcharging.reservationservice.entity.Reservation;
import com.evcharging.reservationservice.exception.BadRequestException;
import com.evcharging.reservationservice.exception.ResourceNotFoundException;
import com.evcharging.reservationservice.repository.ReservationRepository;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;

    public ReservationService(ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    public Reservation createReservation(Reservation request) {
        if (request.getStationId() == null) {
            throw new BadRequestException("Station ID is required to create a reservation.");
        }
        if (request.getScheduledDate() == null || request.getScheduledDate().isBlank()) {
            request.setScheduledDate(LocalDate.now().toString());
        }
        if (request.getStartTime() == null || request.getStartTime().isBlank()) {
            request.setStartTime("10:00");
        }
        if (request.getDurationMinutes() == null || request.getDurationMinutes() <= 0) {
            request.setDurationMinutes(45);
        }
        if (request.getRequestedPowerKw() == null || request.getRequestedPowerKw() <= 0) {
            request.setRequestedPowerKw(50.0);
        }
        if (request.getChargerSlotId() == null || request.getChargerSlotId() <= 0) {
            request.setChargerSlotId(1);
        }
        if (request.getUserId() == null) {
            request.setUserId(1L);
        }
        if (request.getUserName() == null || request.getUserName().isBlank()) {
            request.setUserName("ChargeFlow Driver");
        }
        if (request.getEstimatedCost() == null || request.getEstimatedCost() <= 0) {
            double kwh = request.getRequestedPowerKw() * (request.getDurationMinutes() / 60.0);
            request.setEstimatedCost(Math.round(kwh * 12.5 * 100.0) / 100.0);
        }
        request.setStatus("CONFIRMED");
        return reservationRepository.save(request);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAllByOrderByCreatedAtDesc();
    }

    public Reservation getReservationById(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with ID: " + id));
    }

    public List<Reservation> getReservationsByUser(Long userId) {
        return reservationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Reservation> getReservationsByStation(Long stationId) {
        return reservationRepository.findByStationIdOrderByCreatedAtDesc(stationId);
    }

    public Reservation rescheduleReservation(Long id, Reservation updates) {
        Reservation existing = getReservationById(id);
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus()) || "COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new BadRequestException("Cannot reschedule a " + existing.getStatus() + " reservation.");
        }
        if (updates.getScheduledDate() != null && !updates.getScheduledDate().isBlank()) {
            existing.setScheduledDate(updates.getScheduledDate());
        }
        if (updates.getStartTime() != null && !updates.getStartTime().isBlank()) {
            existing.setStartTime(updates.getStartTime());
        }
        if (updates.getDurationMinutes() != null && updates.getDurationMinutes() > 0) {
            existing.setDurationMinutes(updates.getDurationMinutes());
        }
        if (updates.getChargerSlotId() != null && updates.getChargerSlotId() > 0) {
            existing.setChargerSlotId(updates.getChargerSlotId());
        }
        if (updates.getNotes() != null) {
            existing.setNotes(updates.getNotes());
        }
        return reservationRepository.save(existing);
    }

    public Reservation updateStatus(Long id, String status) {
        Reservation existing = getReservationById(id);
        if (status == null || status.isBlank()) {
            throw new BadRequestException("Status value is required.");
        }
        existing.setStatus(status.toUpperCase());
        return reservationRepository.save(existing);
    }

    public Reservation cancelReservation(Long id) {
        Reservation existing = getReservationById(id);
        existing.setStatus("CANCELLED");
        return reservationRepository.save(existing);
    }

    public void deleteReservation(Long id) {
        Reservation existing = getReservationById(id);
        reservationRepository.delete(existing);
    }
}
