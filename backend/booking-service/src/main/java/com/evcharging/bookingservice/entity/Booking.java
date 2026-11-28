package com.evcharging.bookingservice.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    private Long stationId;

    private Integer chargerSlotId = 1;

    private LocalDateTime bookingTime = LocalDateTime.now();

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Long durationMinutes = 0L;

    // Requested charging power (e.g. 50 kW)
    private Double requestedPowerKw = 50.0;

    // Real-time energy telemetry
    private Double energyConsumedKwh = 0.0;

    // Live power draw rate during active charging (kW)
    private Double currentChargingRateKw = 0.0;

    // Battery State of Charge (%)
    private Double batterySoCPercentage = 20.0;

    // Status lifecycle: RESERVED -> PLUGGED_IN -> CHARGING -> COMPLETED / CANCELLED
    private String status = "RESERVED";

    private Double cost = 0.0;

    public Booking() {
    }

    public Booking(Long userId, Long stationId, Double requestedPowerKw) {
        this.userId = userId;
        this.stationId = stationId;
        this.requestedPowerKw = (requestedPowerKw != null && requestedPowerKw > 0) ? requestedPowerKw : 50.0;
        this.bookingTime = LocalDateTime.now();
        this.status = "RESERVED";
        this.energyConsumedKwh = 0.0;
        this.currentChargingRateKw = 0.0;
        this.batterySoCPercentage = 20.0;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Integer getChargerSlotId() {
        return chargerSlotId;
    }

    public void setChargerSlotId(Integer chargerSlotId) {
        this.chargerSlotId = chargerSlotId;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public Long getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Long durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public Double getRequestedPowerKw() {
        return requestedPowerKw;
    }

    public void setRequestedPowerKw(Double requestedPowerKw) {
        this.requestedPowerKw = requestedPowerKw;
    }

    public Double getEnergyConsumedKwh() {
        return energyConsumedKwh;
    }

    public void setEnergyConsumedKwh(Double energyConsumedKwh) {
        this.energyConsumedKwh = energyConsumedKwh;
    }

    public Double getCurrentChargingRateKw() {
        return currentChargingRateKw;
    }

    public void setCurrentChargingRateKw(Double currentChargingRateKw) {
        this.currentChargingRateKw = currentChargingRateKw;
    }

    public Double getBatterySoCPercentage() {
        return batterySoCPercentage;
    }

    public void setBatterySoCPercentage(Double batterySoCPercentage) {
        this.batterySoCPercentage = batterySoCPercentage;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getCost() {
        return cost;
    }

    public void setCost(Double cost) {
        this.cost = cost;
    }
}