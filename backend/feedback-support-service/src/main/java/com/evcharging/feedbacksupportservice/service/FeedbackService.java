package com.evcharging.feedbacksupportservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.evcharging.feedbacksupportservice.entity.StationFeedback;
import com.evcharging.feedbacksupportservice.exception.BadRequestException;
import com.evcharging.feedbacksupportservice.exception.ResourceNotFoundException;
import com.evcharging.feedbacksupportservice.repository.StationFeedbackRepository;

@Service
public class FeedbackService {

    private final StationFeedbackRepository feedbackRepository;

    public FeedbackService(StationFeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    public StationFeedback submitFeedback(StationFeedback request) {
        if (request.getComment() == null || request.getComment().isBlank()) {
            throw new BadRequestException("Feedback comment cannot be empty.");
        }
        if (request.getRating() == null || request.getRating() < 1 || request.getRating() > 5) {
            throw new BadRequestException("Rating must be between 1 and 5.");
        }
        if (request.getUserId() == null) request.setUserId(1L);
        if (request.getUserName() == null || request.getUserName().isBlank()) request.setUserName("ChargeFlow Driver");
        if (request.getStationName() == null || request.getStationName().isBlank()) request.setStationName("General Network Experience");
        if (request.getCategory() == null || request.getCategory().isBlank()) request.setCategory("Charging Speed");
        request.setStatus("PUBLISHED");
        return feedbackRepository.save(request);
    }

    public List<StationFeedback> getAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<StationFeedback> getFeedbackByUser(Long userId) {
        return feedbackRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<StationFeedback> getFeedbackByStation(Long stationId) {
        return feedbackRepository.findByStationIdOrderByCreatedAtDesc(stationId);
    }

    public StationFeedback markHelpful(Long id) {
        StationFeedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found with ID: " + id));
        feedback.setHelpfulCount((feedback.getHelpfulCount() == null ? 0 : feedback.getHelpfulCount()) + 1);
        return feedbackRepository.save(feedback);
    }

    public void deleteFeedback(Long id) {
        StationFeedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found with ID: " + id));
        feedbackRepository.delete(feedback);
    }
}
