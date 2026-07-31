package com.vijay.employeemanagement.dto;

public record JwtResponse(
        String token,
        String type,
        Long id,
        String email,
        String fullName,
        String role
) {
    public JwtResponse(String token, Long id, String email, String fullName, String role) {
        this(token, "Bearer", id, email, fullName, role);
    }
}
