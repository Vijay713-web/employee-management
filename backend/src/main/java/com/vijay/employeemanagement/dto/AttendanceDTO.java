package com.vijay.employeemanagement.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record AttendanceDTO(
        Long id,
        Long employeeId,
        String employeeName,
        LocalDate date,
        LocalTime checkInTime,
        LocalTime checkOutTime,
        String status,
        Double workingHours,
        Double overtimeHours,
        Long shiftId,
        String shiftName
) {}
