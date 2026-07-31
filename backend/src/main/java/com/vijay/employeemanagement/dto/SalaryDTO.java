package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record SalaryDTO(
        Long id,
        Long employeeId,
        String employeeName,
        String designation,
        String department,
        Double basicSalary,
        Double hra,
        Double da,
        Double medicalAllowance,
        Double specialAllowance,
        Double bonus,
        Double pf,
        Double professionalTax,
        Double tds,
        Double otherDeductions,
        Double netPay,
        LocalDate effectiveFrom,
        LocalDate effectiveTo,
        String salaryStructure,
        Long updatedById,
        String updatedByName,
        String remarks
) {}
