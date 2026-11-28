package com.evcharging.userservice;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.evcharging.userservice.dto.LoginRequest;
import com.evcharging.userservice.dto.LoginResponse;
import com.evcharging.userservice.dto.RegisterRequest;
import com.evcharging.userservice.dto.UserResponse;
import com.evcharging.userservice.entity.User;
import com.evcharging.userservice.exception.BadRequestException;
import com.evcharging.userservice.exception.ResourceNotFoundException;
import com.evcharging.userservice.repository.UserRepository;
import com.evcharging.userservice.security.JwtService;
import com.evcharging.userservice.service.UserService;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserService userService;

    @Test
    void registerUser_savesEncodedUserSuccessfully() {
        RegisterRequest req = new RegisterRequest("Rohan", "rohan@chargeflow.in", "secret123", "+919999999999", "ROLE_CUSTOMER");
        when(userRepository.findByEmail("rohan@chargeflow.in")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("secret123")).thenReturn("ENC_secret123");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });

        UserResponse res = userService.registerUser(req);

        assertEquals(1L, res.getId());
        assertEquals("rohan@chargeflow.in", res.getEmail());
        assertEquals("ROLE_CUSTOMER", res.getRole());
        verify(passwordEncoder).encode("secret123");
    }

    @Test
    void registerUser_duplicateEmailThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest("Rohan", "dup@chargeflow.in", "secret123", "+919999999999", "ROLE_CUSTOMER");
        when(userRepository.findByEmail("dup@chargeflow.in")).thenReturn(Optional.of(new User()));

        assertThrows(BadRequestException.class, () -> userService.registerUser(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void loginUser_validCredentialsReturnsJwtToken() {
        User existing = new User("Rohan", "rohan@chargeflow.in", "ENC_pass", "+919999999999", "ROLE_CUSTOMER");
        existing.setId(2L);

        LoginRequest req = new LoginRequest();
        req.setEmail("rohan@chargeflow.in");
        req.setPassword("pass123");

        when(userRepository.findByEmail("rohan@chargeflow.in")).thenReturn(Optional.of(existing));
        when(passwordEncoder.matches("pass123", "ENC_pass")).thenReturn(true);
        when(jwtService.generateToken("rohan@chargeflow.in")).thenReturn("jwt-token-xyz");

        LoginResponse res = userService.loginUser(req);

        assertEquals("jwt-token-xyz", res.getToken());
        assertEquals("Login successful", res.getMessage());
        assertEquals(2L, res.getId());
    }

    @Test
    void loginUser_wrongPasswordThrowsBadRequest() {
        User existing = new User("Rohan", "rohan@chargeflow.in", "ENC_pass", "+919999999999", "ROLE_CUSTOMER");
        LoginRequest req = new LoginRequest();
        req.setEmail("rohan@chargeflow.in");
        req.setPassword("wrong");

        when(userRepository.findByEmail("rohan@chargeflow.in")).thenReturn(Optional.of(existing));
        when(passwordEncoder.matches("wrong", "ENC_pass")).thenReturn(false);

        assertThrows(BadRequestException.class, () -> userService.loginUser(req));
    }

    @Test
    void getUserById_missingThrowsResourceNotFound() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> userService.getUserById(99L));
    }
}
