package com.evcharging.reservationservice;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import com.evcharging.reservationservice.entity.Reservation;
import com.evcharging.reservationservice.repository.ReservationRepository;

import java.time.LocalDate;

@SpringBootApplication
public class ReservationServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ReservationServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedReservations(ReservationRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                Reservation r1 = new Reservation();
                r1.setReservationCode("CF-RES-4102");
                r1.setUserId(1L);
                r1.setUserName("Rohan Mehta");
                r1.setStationId(1L);
                r1.setStationName("Indiranagar Fast Plaza");
                r1.setLocation("100ft Road, Bengaluru");
                r1.setChargerSlotId(2);
                r1.setVehicleModel("Tata Nexon EV Max");
                r1.setConnectorType("CCS2 Fast DC");
                r1.setRequestedPowerKw(50.0);
                r1.setScheduledDate(LocalDate.now().plusDays(1).toString());
                r1.setStartTime("10:30");
                r1.setDurationMinutes(45);
                r1.setEstimatedCost(468.75);
                r1.setNotes("Morning commute top-up before highway drive");
                r1.setStatus("CONFIRMED");
                repository.save(r1);

                Reservation r2 = new Reservation();
                r2.setReservationCode("CF-RES-4109");
                r2.setUserId(1L);
                r2.setUserName("Rohan Mehta");
                r2.setStationId(2L);
                r2.setStationName("Whitefield Charge Park");
                r2.setLocation("ITPL Main Road, Bengaluru");
                r2.setChargerSlotId(1);
                r2.setVehicleModel("Hyundai Ioniq 5");
                r2.setConnectorType("CCS2 Ultra 150kW");
                r2.setRequestedPowerKw(120.0);
                r2.setScheduledDate(LocalDate.now().toString());
                r2.setStartTime("18:00");
                r2.setDurationMinutes(30);
                r2.setEstimatedCost(870.0);
                r2.setNotes("Evening quick charge near tech park");
                r2.setStatus("CONFIRMED");
                repository.save(r2);
            }
        };
    }
}
