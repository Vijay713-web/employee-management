package com.vijay.employeemanagement.dto;

import java.time.LocalDate;

public record EmployeeDTO(
        Long id,
        String employeeCode,
        String firstName,
        String lastName,
        String email,
        String phone,
        String alternatePhone,
        LocalDate dateOfBirth,
        String gender,
        String bloodGroup,
        String maritalStatus,
        String profileImage,
        String aadharNumber,
        String panNumber,
        
        // Address
        String currentAddress,
        String permanentAddress,
        String city,
        String state,
        String pincode,
        String country,
        
        // Emergency Contact
        String emergencyContactName,
        String emergencyContactRelation,
        String emergencyContactPhone,
        
        // Employment
        String department,
        String designation,
        LocalDate joiningDate,
        LocalDate confirmationDate,
        Integer probationPeriod,
        String employmentType,
        Long reportingManagerId,
        String reportingManagerName,
        
        // Salary
        Double basicSalary,
        Double hra,
        Double da,
        Double medicalAllowance,
        Double specialAllowance,
        
        // Bank Details
        String pfNumber,
        String esiNumber,
        String uanNumber,
        String bankName,
        String accountNumber,
        String ifscCode,
        String branch,
        
        // Documents
        String resumeUrl,
        String offerLetterUrl,
        String appointmentLetterUrl,
        String idProofUrl,
        String addressProofUrl,
        
        // Skills & Education
        String skills,
        String highestQualification,
        String university,
        Integer yearOfPassing,
        Double previousExperience,
        String previousCompany,
        
        // Status
        String status,
        LocalDate resignationDate,
        LocalDate lastWorkingDay,
        LocalDate exitInterviewDate,
        String notes
) {}
