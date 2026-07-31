package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.EmployeeDTO;
import com.vijay.employeemanagement.exception.ResourceNotFoundException;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final AuthService authService;

    public EmployeeService(EmployeeRepository employeeRepository, AuthService authService) {
        this.employeeRepository = employeeRepository;
        this.authService = authService;
    }

    public List<EmployeeDTO> getAllEmployees() {
        return employeeRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public EmployeeDTO getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToDTO(employee);
    }

    public EmployeeDTO createEmployee(EmployeeDTO dto, String currentUserEmail) {
        User currentUser = authService.getCurrentUser(currentUserEmail);
        Employee employee = mapToEntity(dto);
        employee.setCreatedBy(currentUser);
        
        // Auto-generate employeeCode
        long count = employeeRepository.count() + 1;
        employee.setEmployeeCode("EMP-" + String.format("%05d", count));

        Employee saved = employeeRepository.save(employee);
        return mapToDTO(saved);
    }

    public void bulkCreate(List<EmployeeDTO> dtos, String currentUserEmail) {
        for (EmployeeDTO dto : dtos) {
            createEmployee(dto, currentUserEmail);
        }
    }

    public EmployeeDTO updateEmployee(Long id, EmployeeDTO dto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        
        employee.setFirstName(dto.firstName());
        employee.setLastName(dto.lastName());
        employee.setEmail(dto.email());
        employee.setPhone(dto.phone());
        employee.setAlternatePhone(dto.alternatePhone());
        employee.setDateOfBirth(dto.dateOfBirth());
        employee.setGender(dto.gender());
        employee.setBloodGroup(dto.bloodGroup());
        employee.setMaritalStatus(dto.maritalStatus());
        employee.setProfileImage(dto.profileImage());
        employee.setAadharNumber(dto.aadharNumber());
        employee.setPanNumber(dto.panNumber());
        
        // Address
        employee.setCurrentAddress(dto.currentAddress());
        employee.setPermanentAddress(dto.permanentAddress());
        employee.setCity(dto.city());
        employee.setState(dto.state());
        employee.setPincode(dto.pincode());
        employee.setCountry(dto.country());
        
        // Emergency
        employee.setEmergencyContactName(dto.emergencyContactName());
        employee.setEmergencyContactRelation(dto.emergencyContactRelation());
        employee.setEmergencyContactPhone(dto.emergencyContactPhone());

        // Employment
        employee.setDepartment(dto.department());
        employee.setDesignation(dto.designation());
        employee.setJoiningDate(dto.joiningDate());
        employee.setConfirmationDate(dto.confirmationDate());
        employee.setProbationPeriod(dto.probationPeriod());
        employee.setEmploymentType(dto.employmentType());
        
        if (dto.reportingManagerId() != null) {
            Employee manager = employeeRepository.findById(dto.reportingManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            employee.setReportingManager(manager);
        } else {
            employee.setReportingManager(null);
        }

        // Salary
        employee.setBasicSalary(dto.basicSalary());
        employee.setHra(dto.hra());
        employee.setDa(dto.da());
        employee.setMedicalAllowance(dto.medicalAllowance());
        employee.setSpecialAllowance(dto.specialAllowance());

        // Bank Details
        employee.setPfNumber(dto.pfNumber());
        employee.setEsiNumber(dto.esiNumber());
        employee.setUanNumber(dto.uanNumber());
        employee.setBankName(dto.bankName());
        employee.setAccountNumber(dto.accountNumber());
        employee.setIfscCode(dto.ifscCode());
        employee.setBranch(dto.branch());

        // Documents
        employee.setResumeUrl(dto.resumeUrl());
        employee.setOfferLetterUrl(dto.offerLetterUrl());
        employee.setAppointmentLetterUrl(dto.appointmentLetterUrl());
        employee.setIdProofUrl(dto.idProofUrl());
        employee.setAddressProofUrl(dto.addressProofUrl());

        // Skills & Education
        employee.setSkills(dto.skills());
        employee.setHighestQualification(dto.highestQualification());
        employee.setUniversity(dto.university());
        employee.setYearOfPassing(dto.yearOfPassing());
        employee.setPreviousExperience(dto.previousExperience());
        employee.setPreviousCompany(dto.previousCompany());

        employee.setStatus(dto.status());
        employee.setResignationDate(dto.resignationDate());
        employee.setLastWorkingDay(dto.lastWorkingDay());
        employee.setExitInterviewDate(dto.exitInterviewDate());
        employee.setNotes(dto.notes());

        Employee updated = employeeRepository.save(employee);
        return mapToDTO(updated);
    }

    public void deleteEmployee(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        // Soft delete (or toggle status to INACTIVE/TERMINATED)
        employee.setStatus("INACTIVE");
        employeeRepository.save(employee);
    }

    public List<EmployeeDTO> searchEmployees(String query) {
        return employeeRepository.search(query).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private EmployeeDTO mapToDTO(Employee entity) {
        return new EmployeeDTO(
                entity.getId(),
                entity.getEmployeeCode(),
                entity.getFirstName(),
                entity.getLastName(),
                entity.getEmail(),
                entity.getPhone(),
                entity.getAlternatePhone(),
                entity.getDateOfBirth(),
                entity.getGender(),
                entity.getBloodGroup(),
                entity.getMaritalStatus(),
                entity.getProfileImage(),
                entity.getAadharNumber(),
                entity.getPanNumber(),
                entity.getCurrentAddress(),
                entity.getPermanentAddress(),
                entity.getCity(),
                entity.getState(),
                entity.getPincode(),
                entity.getCountry(),
                entity.getEmergencyContactName(),
                entity.getEmergencyContactRelation(),
                entity.getEmergencyContactPhone(),
                entity.getDepartment(),
                entity.getDesignation(),
                entity.getJoiningDate(),
                entity.getConfirmationDate(),
                entity.getProbationPeriod(),
                entity.getEmploymentType(),
                entity.getReportingManager() != null ? entity.getReportingManager().getId() : null,
                entity.getReportingManager() != null ? entity.getReportingManager().getFirstName() + " " + entity.getReportingManager().getLastName() : null,
                entity.getBasicSalary(),
                entity.getHra(),
                entity.getDa(),
                entity.getMedicalAllowance(),
                entity.getSpecialAllowance(),
                entity.getPfNumber(),
                entity.getEsiNumber(),
                entity.getUanNumber(),
                entity.getBankName(),
                entity.getAccountNumber(),
                entity.getIfscCode(),
                entity.getBranch(),
                entity.getResumeUrl(),
                entity.getOfferLetterUrl(),
                entity.getAppointmentLetterUrl(),
                entity.getIdProofUrl(),
                entity.getAddressProofUrl(),
                entity.getSkills(),
                entity.getHighestQualification(),
                entity.getUniversity(),
                entity.getYearOfPassing(),
                entity.getPreviousExperience(),
                entity.getPreviousCompany(),
                entity.getStatus(),
                entity.getResignationDate(),
                entity.getLastWorkingDay(),
                entity.getExitInterviewDate(),
                entity.getNotes()
        );
    }

    private Employee mapToEntity(EmployeeDTO dto) {
        return Employee.builder()
                .firstName(dto.firstName())
                .lastName(dto.lastName())
                .email(dto.email())
                .phone(dto.phone())
                .alternatePhone(dto.alternatePhone())
                .dateOfBirth(dto.dateOfBirth())
                .gender(dto.gender())
                .bloodGroup(dto.bloodGroup())
                .maritalStatus(dto.maritalStatus())
                .profileImage(dto.profileImage())
                .aadharNumber(dto.aadharNumber())
                .panNumber(dto.panNumber())
                .currentAddress(dto.currentAddress())
                .permanentAddress(dto.permanentAddress())
                .city(dto.city())
                .state(dto.state())
                .pincode(dto.pincode())
                .country(dto.country())
                .emergencyContactName(dto.emergencyContactName())
                .emergencyContactRelation(dto.emergencyContactRelation())
                .emergencyContactPhone(dto.emergencyContactPhone())
                .department(dto.department())
                .designation(dto.designation())
                .joiningDate(dto.joiningDate())
                .confirmationDate(dto.confirmationDate())
                .probationPeriod(dto.probationPeriod())
                .employmentType(dto.employmentType())
                .basicSalary(dto.basicSalary())
                .hra(dto.hra())
                .da(dto.da())
                .medicalAllowance(dto.medicalAllowance())
                .specialAllowance(dto.specialAllowance())
                .pfNumber(dto.pfNumber())
                .esiNumber(dto.esiNumber())
                .uanNumber(dto.uanNumber())
                .bankName(dto.bankName())
                .accountNumber(dto.accountNumber())
                .ifscCode(dto.ifscCode())
                .branch(dto.branch())
                .resumeUrl(dto.resumeUrl())
                .offerLetterUrl(dto.offerLetterUrl())
                .appointmentLetterUrl(dto.appointmentLetterUrl())
                .idProofUrl(dto.idProofUrl())
                .addressProofUrl(dto.addressProofUrl())
                .skills(dto.skills())
                .highestQualification(dto.highestQualification())
                .university(dto.university())
                .yearOfPassing(dto.yearOfPassing())
                .previousExperience(dto.previousExperience())
                .previousCompany(dto.previousCompany())
                .status(dto.status() != null ? dto.status() : "ACTIVE")
                .resignationDate(dto.resignationDate())
                .lastWorkingDay(dto.lastWorkingDay())
                .exitInterviewDate(dto.exitInterviewDate())
                .notes(dto.notes())
                .build();
    }
}
