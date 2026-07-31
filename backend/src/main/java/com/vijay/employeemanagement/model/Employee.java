package com.vijay.employeemanagement.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "employees")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String employeeCode; // Auto-generated e.g. EMP-00001

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = true)
    private String phone;

    @Column(nullable = true)
    private String alternatePhone;

    @Column(nullable = true)
    private LocalDate dateOfBirth;

    @Column(nullable = true)
    private String gender;

    @Column(nullable = true)
    private String bloodGroup;

    @Column(nullable = true)
    private String maritalStatus;

    @Column(nullable = true)
    private String profileImage;

    @Column(nullable = true)
    private String aadharNumber;

    @Column(nullable = true)
    private String panNumber;

    // Address
    @Column(nullable = true)
    private String currentAddress;

    @Column(nullable = true)
    private String permanentAddress;

    @Column(nullable = true)
    private String city;

    @Column(nullable = true)
    private String state;

    @Column(nullable = true)
    private String pincode;

    @Column(nullable = true)
    private String country;

    // Emergency Contact
    @Column(nullable = true)
    private String emergencyContactName;

    @Column(nullable = true)
    private String emergencyContactRelation;

    @Column(nullable = true)
    private String emergencyContactPhone;

    // Employment details
    @Column(nullable = true)
    private String department;

    @Column(nullable = true)
    private String designation;

    @Column(nullable = true)
    private LocalDate joiningDate;

    @Column(nullable = true)
    private LocalDate confirmationDate;

    @Column(nullable = true)
    private Integer probationPeriod; // in months

    @Column(nullable = true)
    private String employmentType; // FULL_TIME, PART_TIME, CONTRACT, INTERN

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporting_manager_id")
    private Employee reportingManager;

    // Salary Details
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

    // Bank Details
    @Column(nullable = true)
    private String pfNumber;

    @Column(nullable = true)
    private String esiNumber;

    @Column(nullable = true)
    private String uanNumber;

    @Column(nullable = true)
    private String bankName;

    @Column(nullable = true)
    private String accountNumber;

    @Column(nullable = true)
    private String ifscCode;

    @Column(nullable = true)
    private String branch;

    // Documents
    @Column(nullable = true)
    private String resumeUrl;

    @Column(nullable = true)
    private String offerLetterUrl;

    @Column(nullable = true)
    private String appointmentLetterUrl;

    @Column(nullable = true)
    private String idProofUrl;

    @Column(nullable = true)
    private String addressProofUrl;

    // Skills & Education
    @Column(columnDefinition = "TEXT")
    private String skills; // JSON or comma-separated string

    @Column(nullable = true)
    private String highestQualification;

    @Column(nullable = true)
    private String university;

    @Column(nullable = true)
    private Integer yearOfPassing;

    @Column(nullable = true)
    private Double previousExperience; // in years

    @Column(nullable = true)
    private String previousCompany;

    // Status
    @Column(nullable = false)
    @ColumnDefault("'ACTIVE'")
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, INACTIVE, RESIGNED, TERMINATED

    @Column(nullable = true)
    private LocalDate resignationDate;

    @Column(nullable = true)
    private LocalDate lastWorkingDay;

    @Column(nullable = true)
    private LocalDate exitInterviewDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id")
    private User createdBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "ACTIVE";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
