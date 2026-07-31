package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record PromotionDTO(
        Long id,
        Long employeeId,
        String employeeName,
        String oldDesignation,
        String newDesignation,
        Double oldSalary,
        Double newSalary,
        LocalDate effectiveDate,
        String reason,
        Long approvedById,
        String approvedByName
) {}
