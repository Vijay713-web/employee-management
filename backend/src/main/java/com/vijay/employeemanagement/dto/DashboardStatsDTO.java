package com.vijay.employeemanagement.dto;

public record DashboardStatsDTO(
        long totalEmployees,
        long presentCount,
        long leaveCount,
        long pendingApprovals,
        double payrollTotal
) {}
