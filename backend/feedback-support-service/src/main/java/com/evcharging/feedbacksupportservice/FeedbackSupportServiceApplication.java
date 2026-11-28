package com.evcharging.feedbacksupportservice;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import com.evcharging.feedbacksupportservice.entity.StationFeedback;
import com.evcharging.feedbacksupportservice.entity.SupportTicket;
import com.evcharging.feedbacksupportservice.repository.StationFeedbackRepository;
import com.evcharging.feedbacksupportservice.repository.SupportTicketRepository;

@SpringBootApplication
public class FeedbackSupportServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(FeedbackSupportServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedFeedbackAndSupport(
            StationFeedbackRepository feedbackRepository,
            SupportTicketRepository supportRepository) {
        return args -> {
            if (feedbackRepository.count() == 0) {
                StationFeedback f1 = new StationFeedback();
                f1.setUserId(1L);
                f1.setUserName("Rohan Mehta");
                f1.setStationId(1L);
                f1.setStationName("Indiranagar Fast Plaza");
                f1.setRating(5);
                f1.setCategory("Charging Speed");
                f1.setComment("Plugged in my Nexon EV and got steady fast charging with zero waiting. Clean waiting lounge too.");
                f1.setHelpfulCount(8);
                feedbackRepository.save(f1);

                StationFeedback f2 = new StationFeedback();
                f2.setUserId(2L);
                f2.setUserName("Meera Nair");
                f2.setStationId(2L);
                f2.setStationName("Whitefield Charge Park");
                f2.setRating(4);
                f2.setCategory("App Experience");
                f2.setComment("Advance reservation worked smoothly on arrival. Clear bay signage and instant UPI receipt.");
                f2.setHelpfulCount(5);
                feedbackRepository.save(f2);
            }

            if (supportRepository.count() == 0) {
                SupportTicket t1 = new SupportTicket();
                t1.setTicketNumber("SUP-2026-8801");
                t1.setUserId(1L);
                t1.setUserName("Rohan Mehta");
                t1.setUserEmail("alex.driver@voltgrid.com");
                t1.setStationId(1L);
                t1.setStationName("Indiranagar Fast Plaza");
                t1.setCategory("Payment & Refund");
                t1.setPriority("MEDIUM");
                t1.setSubject("Need GST invoice copy for morning fast charge");
                t1.setDescription("Please share a downloadable receipt copy for my charging session completed at Bay #2.");
                t1.setStatus("RESOLVED");
                t1.setAdminReply("Resolved! Your itemized receipt is ready in the Payments tab.");
                supportRepository.save(t1);
            }
        };
    }
}
