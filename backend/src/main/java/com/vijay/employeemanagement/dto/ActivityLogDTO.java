package com.vijay.employeemanagement.dto;

import java.time.LocalDateTime;

public record ActivityLogDTO(
        Long id,
        String userEmail,
        String action,
        String entityType,
        Long entityId,
        String oldValue,
        String newValue,
        String ipAddress,
        LocalDateTime timestamp
) {}
