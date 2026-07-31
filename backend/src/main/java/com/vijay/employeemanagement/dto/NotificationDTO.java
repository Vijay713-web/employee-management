package com.vijay.employeemanagement.dto;

import java.time.LocalDateTime;

public record NotificationDTO(
        Long id,
        Long userId,
        String title,
        String message,
        String type,
        boolean isRead,
        LocalDateTime createdAt
) {}
