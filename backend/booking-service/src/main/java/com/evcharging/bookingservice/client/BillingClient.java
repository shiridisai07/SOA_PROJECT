package com.evcharging.bookingservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.evcharging.bookingservice.dto.BillDTO;
import com.evcharging.bookingservice.dto.GenerateBillRequest;

@FeignClient(name = "billing-service", url = "${BILLING_SERVICE_URL:}")
public interface BillingClient {

    @PostMapping("/api/billing/generate")
    BillDTO generateBill(@RequestBody GenerateBillRequest request);

    @GetMapping("/api/billing/session/{sessionId}")
    BillDTO getBillBySessionId(@PathVariable("sessionId") Long sessionId);
}
