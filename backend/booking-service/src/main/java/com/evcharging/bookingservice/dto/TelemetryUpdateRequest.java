package com.evcharging.bookingservice.dto;

public class TelemetryUpdateRequest {

    private Double energyConsumedKwh;
    private Double currentChargingRateKw;
    private Double batterySoCPercentage;

    public TelemetryUpdateRequest() {
    }

    public TelemetryUpdateRequest(Double energyConsumedKwh, Double currentChargingRateKw, Double batterySoCPercentage) {
        this.energyConsumedKwh = energyConsumedKwh;
        this.currentChargingRateKw = currentChargingRateKw;
        this.batterySoCPercentage = batterySoCPercentage;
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
}
