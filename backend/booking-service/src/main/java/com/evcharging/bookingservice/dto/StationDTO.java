package com.evcharging.bookingservice.dto;

public class StationDTO {

    private Long id;
    private String stationName;
    private String location;
    private Integer totalChargers;
    private Integer availableChargers;
    private String status;
    private Double maxPowerCapacityKw;
    private Double currentLoadKw;
    private Double pricePerKwh;
    private String chargerType;

    public StationDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStationName() {
        return stationName;
    }

    public void setStationName(String stationName) {
        this.stationName = stationName;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Integer getTotalChargers() {
        return totalChargers;
    }

    public void setTotalChargers(Integer totalChargers) {
        this.totalChargers = totalChargers;
    }

    public Integer getAvailableChargers() {
        return availableChargers;
    }

    public void setAvailableChargers(Integer availableChargers) {
        this.availableChargers = availableChargers;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getMaxPowerCapacityKw() {
        return maxPowerCapacityKw;
    }

    public void setMaxPowerCapacityKw(Double maxPowerCapacityKw) {
        this.maxPowerCapacityKw = maxPowerCapacityKw;
    }

    public Double getCurrentLoadKw() {
        return currentLoadKw;
    }

    public void setCurrentLoadKw(Double currentLoadKw) {
        this.currentLoadKw = currentLoadKw;
    }

    public Double getPricePerKwh() {
        return pricePerKwh;
    }

    public void setPricePerKwh(Double pricePerKwh) {
        this.pricePerKwh = pricePerKwh;
    }

    public String getChargerType() {
        return chargerType;
    }

    public void setChargerType(String chargerType) {
        this.chargerType = chargerType;
    }
}