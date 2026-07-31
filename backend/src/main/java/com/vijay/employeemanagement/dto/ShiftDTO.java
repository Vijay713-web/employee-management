package com.vijay.employeemanagement.dto;

import java.time.LocalTime;

public record ShiftDTO(
        Long id,
        String name,
        LocalTime startTime,
        LocalTime endTime,
        String description
) {}
