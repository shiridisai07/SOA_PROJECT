package com.evcharging.feedbacksupportservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.evcharging.feedbacksupportservice.entity.StationFeedback;

@Repository
public interface StationFeedbackRepository extends JpaRepository<StationFeedback, Long> {
    List<StationFeedback> findAllByOrderByCreatedAtDesc();
    List<StationFeedback> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<StationFeedback> findByStationIdOrderByCreatedAtDesc(Long stationId);
}
