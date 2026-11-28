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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evcharging.feedbacksupportservice.entity.SupportTicket;
import com.evcharging.feedbacksupportservice.service.SupportService;

@RestController
@RequestMapping("/api/support")
@CrossOrigin(origins = "*")
public class SupportController {

    private final SupportService supportService;

    public SupportController(SupportService supportService) {
        this.supportService = supportService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SupportTicket createTicket(@RequestBody SupportTicket request) {
        return supportService.createTicket(request);
    }

    @GetMapping
    public List<SupportTicket> getAllTickets() {
        return supportService.getAllTickets();
    }

    @GetMapping("/{id}")
    public SupportTicket getTicketById(@PathVariable Long id) {
        return supportService.getTicketById(id);
    }

    @GetMapping("/user/{userId}")
    public List<SupportTicket> getTicketsByUser(@PathVariable Long userId) {
        return supportService.getTicketsByUser(userId);
    }

    @PutMapping("/{id}/reply")
    public SupportTicket replyToTicket(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return supportService.updateTicketReply(
                id,
                payload.get("status"),
                payload.get("adminReply")
        );
    }

    @PutMapping("/{id}/status")
    public SupportTicket updateTicketStatus(@PathVariable Long id, @RequestParam String status) {
        return supportService.updateTicketReply(id, status, null);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> deleteTicket(@PathVariable Long id) {
        supportService.deleteTicket(id);
        return Map.of("success", true, "message", "Support ticket removed");
    }
}
