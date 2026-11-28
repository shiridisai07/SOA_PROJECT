package com.evcharging.feedbacksupportservice.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evcharging.feedbacksupportservice.entity.StationFeedback;
import com.evcharging.feedbacksupportservice.service.FeedbackService;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin(origins = "*")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StationFeedback submitFeedback(@RequestBody StationFeedback request) {
        return feedbackService.submitFeedback(request);
    }

    @GetMapping
    public List<StationFeedback> getAllFeedback() {
        return feedbackService.getAllFeedback();
    }

    @GetMapping("/user/{userId}")
    public List<StationFeedback> getFeedbackByUser(@PathVariable Long userId) {
        return feedbackService.getFeedbackByUser(userId);
    }

    @GetMapping("/station/{stationId}")
    public List<StationFeedback> getFeedbackByStation(@PathVariable Long stationId) {
        return feedbackService.getFeedbackByStation(stationId);
    }

    @PutMapping("/{id}/helpful")
    public StationFeedback markHelpful(@PathVariable Long id) {
        return feedbackService.markHelpful(id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> deleteFeedback(@PathVariable Long id) {
        feedbackService.deleteFeedback(id);
        return Map.of("success", true, "message", "Feedback removed");
    }
}
