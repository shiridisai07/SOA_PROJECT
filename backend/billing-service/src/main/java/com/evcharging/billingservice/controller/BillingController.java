package com.evcharging.billingservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.evcharging.billingservice.dto.GenerateBillRequest;
import com.evcharging.billingservice.dto.PaymentRequest;
import com.evcharging.billingservice.entity.Bill;
import com.evcharging.billingservice.service.BillingService;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // Generate bill for a completed charging session
    @PostMapping("/generate")
    @ResponseStatus(HttpStatus.CREATED)
    public Bill generateBill(@RequestBody GenerateBillRequest request) {
        return billingService.generateBill(request);
    }

    // Pay bill
    @PostMapping("/{id}/pay")
    public Bill payBill(@PathVariable Long id, @RequestBody(required = false) PaymentRequest request) {
        return billingService.payBill(id, request);
    }

    // Get bill by ID
    @GetMapping("/{id}")
    public Bill getBillById(@PathVariable Long id) {
        return billingService.getBillById(id);
    }

    // Get bill by Session ID
    @GetMapping("/session/{sessionId}")
    public Bill getBillBySessionId(@PathVariable Long sessionId) {
        return billingService.getBillBySessionId(sessionId);
    }

    // Get bills by User ID
    @GetMapping("/user/{userId}")
    public List<Bill> getBillsByUserId(@PathVariable Long userId) {
        return billingService.getBillsByUserId(userId);
    }

    // Get all bills
    @GetMapping
    public List<Bill> getAllBills() {
        return billingService.getAllBills();
    }
}
