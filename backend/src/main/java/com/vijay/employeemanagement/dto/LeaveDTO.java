package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record LeaveDTO(
        Long id,
        Long employeeId,
        String employeeName,
        String leaveType, // SICK, CASUAL, ANNUAL, EMERGENCY
        LocalDate startDate,
        LocalDate endDate,
        Integer totalDays,
        String reason,
        String status, // PENDING, APPROVED, REJECTED
        Long approvedById,
        String approvedByName,
        String approvalRemarks,
        java.time.LocalDateTime appliedAt
) {}
