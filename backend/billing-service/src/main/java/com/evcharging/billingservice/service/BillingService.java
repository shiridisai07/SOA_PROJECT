package com.evcharging.billingservice.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.evcharging.billingservice.dto.GenerateBillRequest;
import com.evcharging.billingservice.dto.PaymentRequest;
import com.evcharging.billingservice.entity.Bill;
import com.evcharging.billingservice.exception.BadRequestException;
import com.evcharging.billingservice.exception.ResourceNotFoundException;
import com.evcharging.billingservice.repository.BillRepository;

@Service
public class BillingService {

    private final BillRepository billRepository;

    public BillingService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    // Dynamic Session Billing Calculation
    public Bill generateBill(GenerateBillRequest request) {

        if (request.getSessionId() == null || request.getUserId() == null) {
            throw new BadRequestException("Session ID and User ID are required to generate bill");
        }

        // Check if bill already exists for this session
        if (billRepository.findBySessionId(request.getSessionId()).isPresent()) {
            return billRepository.findBySessionId(request.getSessionId()).get();
        }

        Double energyKwh = (request.getEnergyConsumedKwh() != null && request.getEnergyConsumedKwh() >= 0) 
                ? request.getEnergyConsumedKwh() : 0.0;
        Double baseRate = (request.getBaseRatePerKwh() != null && request.getBaseRatePerKwh() > 0) 
                ? request.getBaseRatePerKwh() : 0.25;

        // Base cost
        double energyCost = Math.round((energyKwh * baseRate) * 100.0) / 100.0;

        // Dynamic Grid Peak Demand Surcharge: 20% extra if charged during peak grid hours
        boolean isPeak = Boolean.TRUE.equals(request.getIsPeakHour());
        double peakSurcharge = isPeak ? Math.round((energyCost * 0.20) * 100.0) / 100.0 : 0.0;

        double totalAmount = Math.round((energyCost + peakSurcharge) * 100.0) / 100.0;

        Bill bill = new Bill(
                request.getSessionId(),
                request.getUserId(),
                request.getStationId(),
                energyKwh,
                baseRate,
                energyCost,
                peakSurcharge,
                totalAmount,
                "PENDING"
        );

        return billRepository.save(bill);
    }

    // Pay bill
    public Bill payBill(Long id, PaymentRequest request) {
        Bill bill = getBillById(id);

        if ("PAID".equalsIgnoreCase(bill.getPaymentStatus())) {
            throw new BadRequestException("Bill with ID " + id + " is already paid");
        }

        bill.setPaymentStatus("PAID");
        bill.setPaidAt(LocalDateTime.now());

        return billRepository.save(bill);
    }

    // Get bill by ID
    public Bill getBillById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with ID: " + id));
    }

    // Get bill by Session ID
    public Bill getBillBySessionId(Long sessionId) {
        return billRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found for Session ID: " + sessionId));
    }

    // Get bills by User ID
    public List<Bill> getBillsByUserId(Long userId) {
        return billRepository.findByUserId(userId);
    }

    // Get all bills
    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }
}
