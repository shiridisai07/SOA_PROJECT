package com.evcharging.billingservice.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long sessionId;

    private Long userId;

    private Long stationId;

    private Double energyConsumedKwh;

    private Double baseRatePerKwh;

    private Double energyCost;

    private Double peakSurcharge; // Dynamic surcharge during peak grid demand

    private Double totalAmount;

    private String paymentStatus; // PENDING, PAID, FAILED

    private LocalDateTime issuedAt;

    private LocalDateTime paidAt;

    public Bill() {
    }

    public Bill(Long sessionId, Long userId, Long stationId, 
                Double energyConsumedKwh, Double baseRatePerKwh, 
                Double energyCost, Double peakSurcharge, 
                Double totalAmount, String paymentStatus) {
        this.sessionId = sessionId;
        this.userId = userId;
        this.stationId = stationId;
        this.energyConsumedKwh = energyConsumedKwh;
        this.baseRatePerKwh = baseRatePerKwh;
        this.energyCost = energyCost;
        this.peakSurcharge = peakSurcharge;
        this.totalAmount = totalAmount;
        this.paymentStatus = paymentStatus != null ? paymentStatus : "PENDING";
        this.issuedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getStationId() {
        return stationId;
    }

    public void setStationId(Long stationId) {
        this.stationId = stationId;
    }

    public Double getEnergyConsumedKwh() {
        return energyConsumedKwh;
    }

    public void setEnergyConsumedKwh(Double energyConsumedKwh) {
        this.energyConsumedKwh = energyConsumedKwh;
    }

    public Double getBaseRatePerKwh() {
        return baseRatePerKwh;
    }

    public void setBaseRatePerKwh(Double baseRatePerKwh) {
        this.baseRatePerKwh = baseRatePerKwh;
    }

    public Double getEnergyCost() {
        return energyCost;
    }

    public void setEnergyCost(Double energyCost) {
        this.energyCost = energyCost;
    }

    public Double getPeakSurcharge() {
        return peakSurcharge;
    }

    public void setPeakSurcharge(Double peakSurcharge) {
        this.peakSurcharge = peakSurcharge;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }
}
