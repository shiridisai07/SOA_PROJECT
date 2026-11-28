package com.evcharging.bookingservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import com.evcharging.bookingservice.dto.PowerAllocationRequest;
import com.evcharging.bookingservice.dto.StationDTO;

@FeignClient(name = "station-service", url = "${STATION_SERVICE_URL:}")
public interface StationClient {

    // Get station details by ID
    @GetMapping("/api/stations/{id}")
    StationDTO getStationById(@PathVariable("id") Long id);

    // Atomic allocation of power and charger slot
    @PostMapping("/api/stations/{id}/allocate-power")
    StationDTO allocatePower(
            @PathVariable("id") Long id,
            @RequestBody PowerAllocationRequest request
    );

    // Atomic release of power and charger slot
    @PostMapping("/api/stations/{id}/release-power")
    StationDTO releasePower(
            @PathVariable("id") Long id,
            @RequestBody PowerAllocationRequest request
    );

    // Update available chargers
    @PutMapping("/api/stations/{id}/availability")
    StationDTO updateAvailableChargers(
            @PathVariable("id") Long id,
            @RequestParam("availableChargers") int availableChargers
    );
}