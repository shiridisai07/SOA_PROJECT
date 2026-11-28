package com.evcharging.stationservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.evcharging.stationservice.dto.StationRequest;
import com.evcharging.stationservice.entity.ChargingStation;
import com.evcharging.stationservice.exception.BadRequestException;
import com.evcharging.stationservice.exception.GridOverloadException;
import com.evcharging.stationservice.repository.StationRepository;
import com.evcharging.stationservice.service.StationService;

@ExtendWith(MockitoExtension.class)
class StationServiceTest {

    @Mock
    private StationRepository stationRepository;

    @InjectMocks
    private StationService stationService;

    @Test
    void addStation_createsActiveStationWithDefaults() {
        StationRequest req = new StationRequest();
        req.setStationName("Indiranagar Fast Plaza");
        req.setLocation("100ft Rd, Bengaluru");

        when(stationRepository.save(any(ChargingStation.class))).thenAnswer(inv -> inv.getArgument(0));

        ChargingStation created = stationService.addStation(req);

        assertEquals("Indiranagar Fast Plaza", created.getStationName());
        assertEquals("ACTIVE", created.getStatus());
        assertEquals(4, created.getAvailableChargers());
        assertEquals(150.0, created.getMaxPowerCapacityKw());
    }

    @Test
    void addStation_blankNameThrowsBadRequest() {
        StationRequest req = new StationRequest();
        req.setStationName("  ");
        assertThrows(BadRequestException.class, () -> stationService.addStation(req));
    }

    @Test
    void allocatePowerAndCharger_succeedsWithinCapacity() {
        ChargingStation station = new ChargingStation(
                "Hub 1", "Bengaluru", 4, 3, "ACTIVE", 150.0, 50.0, 12.0, "DC_FAST");
        station.setId(1L);

        when(stationRepository.findById(1L)).thenReturn(Optional.of(station));
        when(stationRepository.allocatePowerAndCharger(1L, 50.0)).thenReturn(1);

        ChargingStation result = stationService.allocatePowerAndCharger(1L, 50.0);

        assertNotNull(result);
        verify(stationRepository).allocatePowerAndCharger(1L, 50.0);
    }

    @Test
    void allocatePowerAndCharger_exceedingCapacityThrowsGridOverload() {
        ChargingStation station = new ChargingStation(
                "Hub 1", "Bengaluru", 4, 2, "ACTIVE", 150.0, 120.0, 12.0, "DC_FAST");
        station.setId(1L);

        when(stationRepository.findById(1L)).thenReturn(Optional.of(station));

        assertThrows(GridOverloadException.class, () -> stationService.allocatePowerAndCharger(1L, 60.0));
        verify(stationRepository, never()).allocatePowerAndCharger(any(), any());
    }

    @Test
    void allocatePowerAndCharger_maintenanceStationThrowsBadRequest() {
        ChargingStation station = new ChargingStation(
                "Hub 2", "Pune", 4, 4, "MAINTENANCE", 150.0, 0.0, 12.0, "DC_FAST");
        station.setId(2L);

        when(stationRepository.findById(2L)).thenReturn(Optional.of(station));

        assertThrows(BadRequestException.class, () -> stationService.allocatePowerAndCharger(2L, 30.0));
    }

    @Test
    void searchStations_filtersByKeyword() {
        ChargingStation st = new ChargingStation("Whitefield Park", "Bengaluru", 4, 4, "ACTIVE", 150.0, 0.0, 12.0, "DC_FAST");
        when(stationRepository.findByLocationContainingIgnoreCaseOrStationNameContainingIgnoreCase("Whitefield", "Whitefield"))
                .thenReturn(List.of(st));

        List<ChargingStation> results = stationService.searchStations(" Whitefield ");
        assertEquals(1, results.size());
    }
}
