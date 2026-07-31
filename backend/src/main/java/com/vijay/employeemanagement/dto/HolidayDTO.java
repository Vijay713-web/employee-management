package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record HolidayDTO(
        Long id,
        String name,
        LocalDate date,
        String type, // NATIONAL, OPTIONAL
        String description
) {}
