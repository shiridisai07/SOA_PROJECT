package com.evcharging.bookingservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.evcharging.bookingservice.dto.ReservationRequest;
import com.evcharging.bookingservice.dto.TelemetryUpdateRequest;
import com.evcharging.bookingservice.entity.Booking;
import com.evcharging.bookingservice.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // 1. Reserve a charging slot (POST /api/bookings)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Booking createBooking(@RequestBody ReservationRequest request) {
        return bookingService.reserveSession(request);
    }

    // Support /api/bookings/reserve alias
    @PostMapping("/reserve")
    @ResponseStatus(HttpStatus.CREATED)
    public Booking reserveSession(@RequestBody ReservationRequest request) {
        return bookingService.reserveSession(request);
    }

    // 2. Plug-in event: Start active charging session (POST /api/bookings/{id}/plug-in)
    @PostMapping("/{id}/plug-in")
    public Booking plugIn(@PathVariable Long id) {
        return bookingService.plugInSession(id);
    }

    // 3. Real-time Energy Telemetry Update (PUT /api/bookings/{id}/telemetry)
    @PutMapping("/{id}/telemetry")
    public Booking updateTelemetry(
            @PathVariable Long id,
            @RequestBody TelemetryUpdateRequest telemetry) {
        return bookingService.updateTelemetry(id, telemetry);
    }

    // 4. Unplug / Stop charging session (POST /api/bookings/{id}/stop)
    @PostMapping("/{id}/stop")
    public Booking stopSession(@PathVariable Long id) {
        return bookingService.stopSession(id);
    }

    // 5. Cancel reservation (PUT /api/bookings/{id}/cancel)
    @PutMapping("/{id}/cancel")
    public Booking cancelBooking(@PathVariable Long id) {
        return bookingService.cancelBooking(id);
    }

    // Get all bookings
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // Get active charging sessions
    @GetMapping("/active")
    public List<Booking> getActiveSessions() {
        return bookingService.getActiveSessions();
    }

    // Get booking by ID
    @GetMapping("/{id}")
    public Booking getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    // Get bookings by User ID
    @GetMapping("/user/{userId}")
    public List<Booking> getBookingsByUserId(@PathVariable Long userId) {
        return bookingService.getBookingsByUserId(userId);
    }

    // Get bookings by Station ID
    @GetMapping("/station/{stationId}")
    public List<Booking> getBookingsByStationId(@PathVariable Long stationId) {
        return bookingService.getBookingsByStationId(stationId);
    }

    // Update booking status
    @PutMapping("/{id}/status")
    public Booking updateBookingStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return bookingService.updateBookingStatus(id, status);
    }
}