package com.evcharging.stationservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.evcharging.stationservice.dto.PowerAllocationRequest;
import com.evcharging.stationservice.dto.StationRequest;
import com.evcharging.stationservice.entity.ChargingStation;
import com.evcharging.stationservice.service.StationService;

@RestController
@RequestMapping("/api/stations")
public class StationController {

    private final StationService stationService;

    public StationController(StationService stationService) {
        this.stationService = stationService;
    }

    // Add a charging station (Create)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChargingStation addStation(@RequestBody StationRequest request) {
        return stationService.addStation(request);
    }

    // Get all charging stations (Read All)
    @GetMapping
    public List<ChargingStation> getAllStations() {
        return stationService.getAllStations();
    }

    // Get station by ID (Read Single)
    @GetMapping("/{id}")
    public ChargingStation getStationById(@PathVariable Long id) {
        return stationService.getStationById(id);
    }

    // Update station details (Update Full)
    @PutMapping("/{id}")
    public ChargingStation updateStation(@PathVariable Long id, @RequestBody StationRequest request) {
        return stationService.updateStation(id, request);
    }

    // Delete station (Delete)
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStation(@PathVariable Long id) {
        stationService.deleteStation(id);
    }

    // Atomic Grid Power and Slot Allocation
    @PostMapping("/{id}/allocate-power")
    public ChargingStation allocatePower(
            @PathVariable Long id,
            @RequestBody(required = false) PowerAllocationRequest request) {
        Double powerKw = (request != null && request.getPowerKw() != null) ? request.getPowerKw() : 50.0;
        return stationService.allocatePowerAndCharger(id, powerKw);
    }

    // Atomic Grid Power and Slot Release
    @PostMapping("/{id}/release-power")
    public ChargingStation releasePower(
            @PathVariable Long id,
            @RequestBody(required = false) PowerAllocationRequest request) {
        Double powerKw = (request != null && request.getPowerKw() != null) ? request.getPowerKw() : 50.0;
        return stationService.releasePowerAndCharger(id, powerKw);
    }

    // Update available chargers directly
    @PutMapping("/{id}/availability")
    public ChargingStation updateAvailability(
            @PathVariable Long id,
            @RequestParam int availableChargers) {
        return stationService.updateAvailableChargers(id, availableChargers);
    }

    // Update station status
    @PutMapping("/{id}/status")
    public ChargingStation updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return stationService.updateStatus(id, status);
    }

    // Search stations by name or location (GET /api/stations/search?q=...)
    @GetMapping("/search")
    public List<ChargingStation> searchStations(@RequestParam(required = false, defaultValue = "") String q) {
        return stationService.searchStations(q);
    }
}