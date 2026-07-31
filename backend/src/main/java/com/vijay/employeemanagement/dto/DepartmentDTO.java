package com.vijay.employeemanagement.dto;

public record DepartmentDTO(
        Long id,
        String name,
        String code,
        Long headId,
        String headName,
        Double budget,
        Integer employeeCount
) {}
