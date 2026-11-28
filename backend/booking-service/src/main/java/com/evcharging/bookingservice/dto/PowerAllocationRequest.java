package com.evcharging.bookingservice.dto;

public class PowerAllocationRequest {
    private Double powerKw = 50.0;

    public PowerAllocationRequest() {
    }

    public PowerAllocationRequest(Double powerKw) {
        this.powerKw = powerKw;
    }

    public Double getPowerKw() {
        return powerKw;
    }

    public void setPowerKw(Double powerKw) {
        this.powerKw = powerKw;
    }
}
