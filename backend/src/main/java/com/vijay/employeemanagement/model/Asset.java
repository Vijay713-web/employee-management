package com.vijay.employeemanagement.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import java.time.LocalDate;

@Entity
@Table(name = "assets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Asset {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String assetCode; // unique identifier e.g. AST-001

    @Column(nullable = false)
    private String assetType; // LAPTOP, MOUSE, MONITOR, ID_CARD, PHONE, CHAIR

    @Column(nullable = false)
    private String make;

    @Column(nullable = false)
    private String model;

    @Column(nullable = true)
    private String serialNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_employee_id")
    private Employee assignedTo;

    @Column(nullable = true)
    private LocalDate assignedDate;

    @Column(nullable = true)
    private LocalDate returnDate;

    @Column(nullable = true)
    private String conditionStatus; // NEW, GOOD, DAMAGED, REPAIRED

    @Column(nullable = false)
    @ColumnDefault("'AVAILABLE'")
    @Builder.Default
    private String status = "AVAILABLE"; // AVAILABLE, ASSIGNED, DAMAGED, RETURNED
}
