package com.evcharging.stationservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.evcharging.stationservice.entity.ChargingStation;

public interface StationRepository extends JpaRepository<ChargingStation, Long> {

    // Atomic allocation of charger slot and grid power to prevent race conditions & grid overload
    @Modifying
    @Transactional
    @Query("UPDATE ChargingStation s SET s.availableChargers = s.availableChargers - 1, s.currentLoadKw = s.currentLoadKw + :powerKw WHERE s.id = :id AND s.availableChargers > 0 AND (s.currentLoadKw + :powerKw) <= s.maxPowerCapacityKw AND s.status = 'ACTIVE'")
    int allocatePowerAndCharger(@Param("id") Long id, @Param("powerKw") Double powerKw);

    // Atomic release of charger slot and power
    @Modifying
    @Transactional
    @Query("UPDATE ChargingStation s SET s.availableChargers = CASE WHEN s.availableChargers < s.totalChargers THEN s.availableChargers + 1 ELSE s.totalChargers END, s.currentLoadKw = CASE WHEN (s.currentLoadKw - :powerKw) < 0 THEN 0.0 ELSE (s.currentLoadKw - :powerKw) END WHERE s.id = :id")
    int releasePowerAndCharger(@Param("id") Long id, @Param("powerKw") Double powerKw);

    // Keyword search across location and station name
    java.util.List<ChargingStation> findByLocationContainingIgnoreCaseOrStationNameContainingIgnoreCase(String location, String stationName);
}