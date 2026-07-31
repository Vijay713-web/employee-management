package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record PerformanceDTO(
        Long id,
        Long employeeId,
        String employeeName,
        String reviewCycle,
        Double selfRating,
        Double managerRating,
        String strengths,
        String improvements,
        Double finalScore,
        Long reviewedById,
        String reviewedByName,
        LocalDate reviewDate
) {}
