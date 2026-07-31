package com.vijay.employeemanagement.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "salaries")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Salary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(nullable = true)
    private Double basicSalary;

    @Column(nullable = true)
    private Double hra;

    @Column(nullable = true)
    private Double da;

    @Column(nullable = true)
    private Double medicalAllowance;

    @Column(nullable = true)
    private Double specialAllowance;

    @Column(nullable = true)
    private Double bonus;

    // Deductions
    @Column(nullable = true)
    private Double pf;

    @Column(nullable = true)
    private Double professionalTax;

    @Column(nullable = true)
    private Double tds;

    @Column(nullable = true)
    private Double otherDeductions;

    @Column(nullable = false)
    private Double netPay; // Calculated

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = true)
    private LocalDate effectiveTo;

    @Column(nullable = true)
    private String salaryStructure; // Template name

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by_user_id")
    private User updatedBy;

    private String remarks;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
