package com.evcharging.stationservice.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "charging_stations")
public class ChargingStation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String stationName;

    private String location;

    private Integer totalChargers = 4;

    private Integer availableChargers = 4;

    private String status = "ACTIVE"; // ACTIVE, MAINTENANCE, OFFLINE

    // Grid Telemetry & Load Balancing Attributes
    private Double maxPowerCapacityKw = 150.0; // Maximum power the grid connection supports

    private Double currentLoadKw = 0.0; // Real-time power load currently drawn

    private Double pricePerKwh = 0.25; // Base energy tariff rate

    private String chargerType = "DC_FAST"; // DC_FAST, AC_LEVEL_2

    public ChargingStation() {
    }

    public ChargingStation(String stationName, String location, Integer totalChargers, 
                           Integer availableChargers, String status, Double maxPowerCapacityKw, 
                           Double currentLoadKw, Double pricePerKwh, String chargerType) {
        this.stationName = stationName;
        this.location = location;
        this.totalChargers = totalChargers;
        this.availableChargers = availableChargers;
        this.status = (status != null && !status.isBlank()) ? status : "ACTIVE";
        this.maxPowerCapacityKw = (maxPowerCapacityKw != null && maxPowerCapacityKw > 0) ? maxPowerCapacityKw : 150.0;
        this.currentLoadKw = (currentLoadKw != null && currentLoadKw >= 0) ? currentLoadKw : 0.0;
        this.pricePerKwh = (pricePerKwh != null && pricePerKwh > 0) ? pricePerKwh : 0.25;
        this.chargerType = (chargerType != null && !chargerType.isBlank()) ? chargerType : "DC_FAST";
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