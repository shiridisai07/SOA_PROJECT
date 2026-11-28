package com.evcharging.bookingservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.evcharging.bookingservice.client.BillingClient;
import com.evcharging.bookingservice.client.StationClient;
import com.evcharging.bookingservice.client.UserClient;
import com.evcharging.bookingservice.dto.BillDTO;
import com.evcharging.bookingservice.dto.ReservationRequest;
import com.evcharging.bookingservice.dto.StationDTO;
import com.evcharging.bookingservice.dto.TelemetryUpdateRequest;
import com.evcharging.bookingservice.dto.UserDTO;
import com.evcharging.bookingservice.entity.Booking;
import com.evcharging.bookingservice.exception.BadRequestException;
import com.evcharging.bookingservice.repository.BookingRepository;
import com.evcharging.bookingservice.service.BookingService;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private StationClient stationClient;

    @Mock
    private UserClient userClient;

    @Mock
    private BillingClient billingClient;

    @InjectMocks
    private BookingService bookingService;

    @Test
    void reserveSession_verifiesUserAllocatesPowerAndSaves() {
        UserDTO user = new UserDTO();
        user.setId(1L);
        when(userClient.getUserById(1L)).thenReturn(user);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(100L);
            return b;
        });

        Booking saved = bookingService.reserveSession(new ReservationRequest(1L, 2L, 60.0));

        assertEquals("RESERVED", saved.getStatus());
        assertEquals(60.0, saved.getRequestedPowerKw());
        verify(stationClient).allocatePower(eq(2L), any());
    }

    @Test
    void plugInAndTelemetry_transitionsCorrectlyAndStopsAtFullBattery() {
        Booking reserved = new Booking(1L, 2L, 50.0);
        reserved.setId(10L);
        reserved.setStatus("RESERVED");

        when(bookingRepository.findById(10L)).thenReturn(Optional.of(reserved));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        Booking charging = bookingService.plugInSession(10L);
        assertEquals("CHARGING", charging.getStatus());
        assertNotNull(charging.getStartTime());

        StationDTO st = new StationDTO();
        st.setPricePerKwh(12.0);
        BillDTO bill = new BillDTO();
        bill.setTotalAmount(240.0);
        when(stationClient.getStationById(2L)).thenReturn(st);
        when(billingClient.generateBill(any())).thenReturn(bill);

        Booking finished = bookingService.updateTelemetry(10L, new TelemetryUpdateRequest(20.0, 48.0, 100.0));
        assertEquals("COMPLETED", finished.getStatus());
        assertEquals(240.0, finished.getCost());
        verify(stationClient).releasePower(eq(2L), any());
    }

    @Test
    void cancelBooking_completedSessionThrowsBadRequest() {
        Booking completed = new Booking(1L, 2L, 50.0);
        completed.setId(55L);
        completed.setStatus("COMPLETED");
        completed.setStartTime(LocalDateTime.now().minusMinutes(30));

        when(bookingRepository.findById(55L)).thenReturn(Optional.of(completed));

        assertThrows(BadRequestException.class, () -> bookingService.cancelBooking(55L));
    }
}
