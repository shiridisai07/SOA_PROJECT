package com.evcharging.billingservice.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evcharging.billingservice.entity.Bill;

public interface BillRepository extends JpaRepository<Bill, Long> {

    Optional<Bill> findBySessionId(Long sessionId);

    List<Bill> findByUserId(Long userId);

    List<Bill> findByPaymentStatus(String paymentStatus);
}
