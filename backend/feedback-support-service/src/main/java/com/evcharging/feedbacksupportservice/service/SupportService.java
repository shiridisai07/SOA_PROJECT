package com.evcharging.feedbacksupportservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.evcharging.feedbacksupportservice.entity.SupportTicket;
import com.evcharging.feedbacksupportservice.exception.BadRequestException;
import com.evcharging.feedbacksupportservice.exception.ResourceNotFoundException;
import com.evcharging.feedbacksupportservice.repository.SupportTicketRepository;

@Service
public class SupportService {

    private final SupportTicketRepository supportRepository;

    public SupportService(SupportTicketRepository supportRepository) {
        this.supportRepository = supportRepository;
    }

    public SupportTicket createTicket(SupportTicket request) {
        if (request.getSubject() == null || request.getSubject().isBlank()) {
            throw new BadRequestException("Support ticket subject is required.");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw new BadRequestException("Please describe the issue so our support team can help.");
        }
        if (request.getUserId() == null) request.setUserId(1L);
        if (request.getUserName() == null || request.getUserName().isBlank()) request.setUserName("ChargeFlow Driver");
        if (request.getCategory() == null || request.getCategory().isBlank()) request.setCategory("Charger Issue");
        if (request.getPriority() == null || request.getPriority().isBlank()) request.setPriority("MEDIUM");
        request.setStatus("OPEN");
        return supportRepository.save(request);
    }

    public List<SupportTicket> getAllTickets() {
        return supportRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<SupportTicket> getTicketsByUser(Long userId) {
        return supportRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public SupportTicket getTicketById(Long id) {
        return supportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found with ID: " + id));
    }

    public SupportTicket updateTicketReply(Long id, String status, String adminReply) {
        SupportTicket existing = getTicketById(id);
        if (status != null && !status.isBlank()) {
            existing.setStatus(status.toUpperCase());
        }
        if (adminReply != null && !adminReply.isBlank()) {
            existing.setAdminReply(adminReply);
        }
        return supportRepository.save(existing);
    }

    public void deleteTicket(Long id) {
        SupportTicket existing = getTicketById(id);
        supportRepository.delete(existing);
    }
}
