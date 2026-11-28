package com.evcharging.reservationservice.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "reservations")
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String reservationCode;

    private Long userId;
    private String userName;

    private Long stationId;
    private String stationName;
    private String location;

    private Integer chargerSlotId = 1;
    private String vehicleModel = "Tata Nexon EV Max";
    private String connectorType = "CCS2 Fast DC";
    private Double requestedPowerKw = 50.0;

    private String scheduledDate;
    private String startTime;
    private Integer durationMinutes = 45;
    private Double estimatedCost = 0.0;

    @Column(length = 500)
    private String notes;

    // CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED
    private String status = "CONFIRMED";

    private LocalDateTime createdAt = LocalDateTime.now();

    public Reservation() {
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "CONFIRMED";
        }
        if (this.reservationCode == null || this.reservationCode.isBlank()) {
            long suffix = Math.abs(System.nanoTime() % 9000) + 1000;
            this.reservationCode = "CF-RES-" + suffix;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReservationCode() { return reservationCode; }
    public void setReservationCode(String reservationCode) { this.reservationCode = reservationCode; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public Long getStationId() { return stationId; }
    public void setStationId(Long stationId) { this.stationId = stationId; }

    public String getStationName() { return stationName; }
    public void setStationName(String stationName) { this.stationName = stationName; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public Integer getChargerSlotId() { return chargerSlotId; }
    public void setChargerSlotId(Integer chargerSlotId) { this.chargerSlotId = chargerSlotId; }

    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }

    public String getConnectorType() { return connectorType; }
    public void setConnectorType(String connectorType) { this.connectorType = connectorType; }

    public Double getRequestedPowerKw() { return requestedPowerKw; }
    public void setRequestedPowerKw(Double requestedPowerKw) { this.requestedPowerKw = requestedPowerKw; }

    public String getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(String scheduledDate) { this.scheduledDate = scheduledDate; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public Double getEstimatedCost() { return estimatedCost; }
    public void setEstimatedCost(Double estimatedCost) { this.estimatedCost = estimatedCost; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
