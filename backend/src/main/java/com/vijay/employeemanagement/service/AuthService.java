package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.JwtResponse;
import com.vijay.employeemanagement.dto.LoginRequest;
import com.vijay.employeemanagement.dto.SignupRequest;
import com.vijay.employeemanagement.exception.ResourceNotFoundException;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.UserRepository;
import com.vijay.employeemanagement.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final ActivityLogService activityLogService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, AuthenticationManager authenticationManager, ActivityLogService activityLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.activityLogService = activityLogService;
    }

    public ApiResponse<Void> signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            return ApiResponse.error("Email is already registered");
        }

        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .role(request.role() != null ? request.role() : "EMPLOYEE")
                .enabled(true)
                .build();

        User saved = userRepository.save(user);
        activityLogService.log(saved.getEmail(), "USER_REGISTERED", "USER", saved.getId(), null, saved.getRole(), "127.0.0.1");
        return ApiResponse.success("User registered successfully", null);
    }

    public ApiResponse<JwtResponse> login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        String token = jwtUtil.generateToken(request.email());
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        activityLogService.log(user.getEmail(), "USER_LOGIN", "AUTH", user.getId(), null, "SUCCESS", "127.0.0.1");

        JwtResponse jwtResponse = new JwtResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole());
        return ApiResponse.success("Login successful", jwtResponse);
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
