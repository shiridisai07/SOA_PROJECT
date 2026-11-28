package com.evcharging.billingservice.dto;

public class GenerateBillRequest {

    private Long sessionId;
    private Long userId;
    private Long stationId;
    private Double energyConsumedKwh;
    private Double baseRatePerKwh;
    private Boolean isPeakHour;

    public GenerateBillRequest() {
    }

    public GenerateBillRequest(Long sessionId, Long userId, Long stationId, 
                               Double energyConsumedKwh, Double baseRatePerKwh, Boolean isPeakHour) {
        this.sessionId = sessionId;
        this.userId = userId;
        this.stationId = stationId;
        this.energyConsumedKwh = energyConsumedKwh;
        this.baseRatePerKwh = baseRatePerKwh;
        this.isPeakHour = isPeakHour;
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

    public Boolean getIsPeakHour() {
        return isPeakHour;
    }

    public void setIsPeakHour(Boolean isPeakHour) {
        this.isPeakHour = isPeakHour;
    }
}
