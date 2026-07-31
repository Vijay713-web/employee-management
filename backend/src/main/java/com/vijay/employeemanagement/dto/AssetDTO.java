package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record AssetDTO(
        Long id,
        String assetCode,
        String assetType,
        String make,
        String model,
        String serialNumber,
        Long assignedToId,
        String assignedToName,
        LocalDate assignedDate,
        LocalDate returnDate,
        String conditionStatus,
        String status
) {}
