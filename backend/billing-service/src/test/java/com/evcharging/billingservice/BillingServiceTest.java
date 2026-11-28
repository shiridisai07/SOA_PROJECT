package com.evcharging.billingservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.evcharging.billingservice.dto.GenerateBillRequest;
import com.evcharging.billingservice.dto.PaymentRequest;
import com.evcharging.billingservice.entity.Bill;
import com.evcharging.billingservice.exception.BadRequestException;
import com.evcharging.billingservice.exception.ResourceNotFoundException;
import com.evcharging.billingservice.repository.BillRepository;
import com.evcharging.billingservice.service.BillingService;

@ExtendWith(MockitoExtension.class)
class BillingServiceTest {

    @Mock
    private BillRepository billRepository;

    @InjectMocks
    private BillingService billingService;

    @Test
    void generateBill_withPeakSurchargeCalculatesTotalCorrectly() {
        GenerateBillRequest req = new GenerateBillRequest(10L, 1L, 2L, 40.0, 10.0, true);
        when(billRepository.findBySessionId(10L)).thenReturn(Optional.empty());
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> inv.getArgument(0));

        Bill bill = billingService.generateBill(req);

        assertEquals(400.0, bill.getEnergyCost());
        assertEquals(80.0, bill.getPeakSurcharge());
        assertEquals(480.0, bill.getTotalAmount());
        assertEquals("PENDING", bill.getPaymentStatus());
    }

    @Test
    void generateBill_missingIdsThrowsBadRequest() {
        GenerateBillRequest req = new GenerateBillRequest(null, 1L, 2L, 10.0, 10.0, false);
        assertThrows(BadRequestException.class, () -> billingService.generateBill(req));
    }

    @Test
    void payBill_updatesStatusAndRejectsDoublePayment() {
        Bill bill = new Bill(11L, 1L, 2L, 20.0, 10.0, 200.0, 0.0, 200.0, "PENDING");
        bill.setId(1L);

        when(billRepository.findById(1L)).thenReturn(Optional.of(bill));
        when(billRepository.save(any(Bill.class))).thenAnswer(inv -> inv.getArgument(0));

        Bill paid = billingService.payBill(1L, new PaymentRequest());
        assertEquals("PAID", paid.getPaymentStatus());
        assertNotNull(paid.getPaidAt());

        assertThrows(BadRequestException.class, () -> billingService.payBill(1L, new PaymentRequest()));
    }

    @Test
    void getBillById_notFoundThrowsException() {
        when(billRepository.findById(888L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> billingService.getBillById(888L));
    }
}
