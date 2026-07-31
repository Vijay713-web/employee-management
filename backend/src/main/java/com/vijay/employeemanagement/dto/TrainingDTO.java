package com.vijay.employeemanagement.dto;

import java.time.LocalDate;
import java.util.Set;

public record TrainingDTO(
        Long id,
        String title,
        String description,
        String trainer,
        LocalDate startDate,
        LocalDate endDate,
        Set<Long> enrolledEmployeeIds,
        Integer enrolledCount,
        String completionStatus
) {}
