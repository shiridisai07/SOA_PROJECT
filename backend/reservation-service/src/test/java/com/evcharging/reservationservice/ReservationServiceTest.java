package com.evcharging.reservationservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.evcharging.reservationservice.entity.Reservation;
import com.evcharging.reservationservice.exception.BadRequestException;
import com.evcharging.reservationservice.exception.ResourceNotFoundException;
import com.evcharging.reservationservice.repository.ReservationRepository;
import com.evcharging.reservationservice.service.ReservationService;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private ReservationService reservationService;

    @Test
    void createReservation_setsDefaultsAndCalculatesEstimatedCost() {
        Reservation req = new Reservation();
        req.setStationId(1L);
        req.setStationName("Indiranagar Fast Plaza");
        req.setRequestedPowerKw(60.0);
        req.setDurationMinutes(30);

        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));

        Reservation saved = reservationService.createReservation(req);

        assertEquals("CONFIRMED", saved.getStatus());
        assertEquals(375.0, saved.getEstimatedCost());
        assertNotNull(saved.getScheduledDate());
        assertEquals("10:00", saved.getStartTime());
        verify(reservationRepository).save(req);
    }

    @Test
    void createReservation_missingStationIdThrowsBadRequest() {
        Reservation req = new Reservation();
        assertThrows(BadRequestException.class, () -> reservationService.createReservation(req));
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void rescheduleReservation_updatesFieldsWhenConfirmed() {
        Reservation existing = new Reservation();
        existing.setId(10L);
        existing.setStatus("CONFIRMED");
        existing.setScheduledDate("2026-12-01");
        existing.setStartTime("10:00");

        Reservation updates = new Reservation();
        updates.setScheduledDate("2026-12-02");
        updates.setStartTime("15:30");
        updates.setDurationMinutes(60);

        when(reservationRepository.findById(10L)).thenReturn(Optional.of(existing));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));

        Reservation result = reservationService.rescheduleReservation(10L, updates);

        assertEquals("2026-12-02", result.getScheduledDate());
        assertEquals("15:30", result.getStartTime());
        assertEquals(60, result.getDurationMinutes());
    }

    @Test
    void rescheduleReservation_cancelledReservationThrowsBadRequest() {
        Reservation existing = new Reservation();
        existing.setId(11L);
        existing.setStatus("CANCELLED");

        when(reservationRepository.findById(11L)).thenReturn(Optional.of(existing));

        assertThrows(BadRequestException.class,
                () -> reservationService.rescheduleReservation(11L, new Reservation()));
    }

    @Test
    void cancelAndGetAllReservations_workCorrectly() {
        Reservation existing = new Reservation();
        existing.setId(12L);
        existing.setStatus("CONFIRMED");

        when(reservationRepository.findById(12L)).thenReturn(Optional.of(existing));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(reservationRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(existing));

        Reservation cancelled = reservationService.cancelReservation(12L);
        assertEquals("CANCELLED", cancelled.getStatus());
        assertEquals(1, reservationService.getAllReservations().size());
    }

    @Test
    void getReservationById_notFoundThrowsException() {
        when(reservationRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> reservationService.getReservationById(999L));
    }
}
