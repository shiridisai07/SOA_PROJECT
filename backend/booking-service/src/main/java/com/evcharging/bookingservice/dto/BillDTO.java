package com.evcharging.bookingservice.dto;

import java.time.LocalDateTime;

public class BillDTO {

    private Long id;
    private Long sessionId;
    private Long userId;
    private Long stationId;
    private Double energyConsumedKwh;
    private Double baseRatePerKwh;
    private Double energyCost;
    private Double peakSurcharge;
    private Double totalAmount;
    private String paymentStatus;
    private LocalDateTime issuedAt;
    private LocalDateTime paidAt;

    public BillDTO() {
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
