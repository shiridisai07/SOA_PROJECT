package com.evcharging.userservice;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.evcharging.userservice.entity.User;
import com.evcharging.userservice.repository.UserRepository;

@SpringBootApplication
public class UserServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDemoUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("alex.driver@voltgrid.com").isEmpty()) {
                userRepository.save(new User(
                        "Rohan Mehta",
                        "alex.driver@voltgrid.com",
                        passwordEncoder.encode("password123"),
                        "+91-98765-01990",
                        "ROLE_CUSTOMER"
                ));
            }
            if (userRepository.findByEmail("sarah.admin@voltgrid.com").isEmpty()) {
                userRepository.save(new User(
                        "Ananya Sharma",
                        "sarah.admin@voltgrid.com",
                        passwordEncoder.encode("adminpassword123"),
                        "+91-98765-01880",
                        "ROLE_ADMIN"
                ));
            }
        };
    }
}
