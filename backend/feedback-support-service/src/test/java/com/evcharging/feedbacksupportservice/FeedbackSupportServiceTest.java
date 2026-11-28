package com.evcharging.feedbacksupportservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.evcharging.feedbacksupportservice.entity.StationFeedback;
import com.evcharging.feedbacksupportservice.entity.SupportTicket;
import com.evcharging.feedbacksupportservice.exception.BadRequestException;
import com.evcharging.feedbacksupportservice.exception.ResourceNotFoundException;
import com.evcharging.feedbacksupportservice.repository.StationFeedbackRepository;
import com.evcharging.feedbacksupportservice.repository.SupportTicketRepository;
import com.evcharging.feedbacksupportservice.service.FeedbackService;
import com.evcharging.feedbacksupportservice.service.SupportService;

@ExtendWith(MockitoExtension.class)
class FeedbackSupportServiceTest {

    @Mock
    private StationFeedbackRepository feedbackRepository;

    @Mock
    private SupportTicketRepository supportRepository;

    @InjectMocks
    private FeedbackService feedbackService;

    @InjectMocks
    private SupportService supportService;

    @Test
    void submitFeedback_validRequestSetsDefaultsAndSaves() {
        StationFeedback req = new StationFeedback();
        req.setStationId(1L);
        req.setStationName("Whitefield Charge Park");
        req.setRating(5);
        req.setComment("Very fast charger and clean bays.");

        when(feedbackRepository.save(any(StationFeedback.class))).thenAnswer(inv -> inv.getArgument(0));

        StationFeedback saved = feedbackService.submitFeedback(req);

        assertEquals("PUBLISHED", saved.getStatus());
        assertEquals(5, saved.getRating());
        assertEquals("ChargeFlow Driver", saved.getUserName());
        verify(feedbackRepository).save(req);
    }

    @Test
    void submitFeedback_invalidRatingOrBlankCommentThrowsBadRequest() {
        StationFeedback blankComment = new StationFeedback();
        blankComment.setRating(5);
        blankComment.setComment("   ");
        assertThrows(BadRequestException.class, () -> feedbackService.submitFeedback(blankComment));

        StationFeedback badRating = new StationFeedback();
        badRating.setRating(7);
        badRating.setComment("Good");
        assertThrows(BadRequestException.class, () -> feedbackService.submitFeedback(badRating));
    }

    @Test
    void markHelpful_incrementsCount() {
        StationFeedback fb = new StationFeedback();
        fb.setId(5L);
        fb.setHelpfulCount(3);

        when(feedbackRepository.findById(5L)).thenReturn(Optional.of(fb));
        when(feedbackRepository.save(any(StationFeedback.class))).thenAnswer(inv -> inv.getArgument(0));

        StationFeedback updated = feedbackService.markHelpful(5L);
        assertEquals(4, updated.getHelpfulCount());
    }

    @Test
    void createAndResolveTicket_lifecycleWorks() {
        SupportTicket req = new SupportTicket();
        req.setSubject("Connector latch stuck");
        req.setDescription("Bay 2 latch did not release after stop.");

        when(supportRepository.save(any(SupportTicket.class))).thenAnswer(inv -> inv.getArgument(0));

        SupportTicket created = supportService.createTicket(req);
        assertEquals("OPEN", created.getStatus());
        assertEquals("MEDIUM", created.getPriority());

        created.setId(20L);
        when(supportRepository.findById(20L)).thenReturn(Optional.of(created));

        SupportTicket resolved = supportService.updateTicketReply(20L, "resolved", "Remote unlock completed.");
        assertEquals("RESOLVED", resolved.getStatus());
        assertEquals("Remote unlock completed.", resolved.getAdminReply());
    }

    @Test
    void getTicketById_missingThrowsNotFound() {
        when(supportRepository.findById(404L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> supportService.getTicketById(404L));
    }
}
