package com.evcharging.bookingservice.dto;

public class ReservationRequest {

    private Long userId;
    private Long stationId;
    private Double requestedPowerKw = 50.0;

    public ReservationRequest() {
    }

    public ReservationRequest(Long userId, Long stationId, Double requestedPowerKw) {
        this.userId = userId;
        this.stationId = stationId;
        this.requestedPowerKw = (requestedPowerKw != null && requestedPowerKw > 0) ? requestedPowerKw : 50.0;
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

    public Double getRequestedPowerKw() {
        return requestedPowerKw;
    }

    public void setRequestedPowerKw(Double requestedPowerKw) {
        this.requestedPowerKw = requestedPowerKw;
    }
}
