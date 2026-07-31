package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.PromotionDTO;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.Promotion;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.PromotionRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PromotionService {

    private final PromotionRepository promotionRepository;
    private final EmployeeRepository employeeRepository;
    private final AuthService authService;

    public PromotionService(PromotionRepository promotionRepository,
                            EmployeeRepository employeeRepository,
                            AuthService authService) {
        this.promotionRepository = promotionRepository;
        this.employeeRepository = employeeRepository;
        this.authService = authService;
    }

    public List<PromotionDTO> getEmployeePromotions(Long employeeId) {
        return promotionRepository.findByEmployeeIdOrderByEffectiveDateDesc(employeeId)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<PromotionDTO> getAllPromotions() {
        return promotionRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public PromotionDTO createPromotion(PromotionDTO dto, String approverEmail) {
        Employee employee = employeeRepository.findById(dto.employeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        User approver = authService.getCurrentUser(approverEmail);

        Promotion promotion = Promotion.builder()
                .employee(employee)
                .oldDesignation(employee.getDesignation())
                .newDesignation(dto.newDesignation())
                .oldSalary(employee.getBasicSalary() != null ? employee.getBasicSalary() : 0.0)
                .newSalary(dto.newSalary())
                .effectiveDate(dto.effectiveDate())
                .reason(dto.reason())
                .approvedBy(approver)
                .build();

        // Update employee record designation & salary
        employee.setDesignation(dto.newDesignation());
        employee.setBasicSalary(dto.newSalary());
        employeeRepository.save(employee);

        return mapToDTO(promotionRepository.save(promotion));
    }

    private PromotionDTO mapToDTO(Promotion entity) {
        return new PromotionDTO(
                entity.getId(),
                entity.getEmployee().getId(),
                entity.getEmployee().getFirstName() + " " + entity.getEmployee().getLastName(),
                entity.getOldDesignation(),
                entity.getNewDesignation(),
                entity.getOldSalary(),
                entity.getNewSalary(),
                entity.getEffectiveDate(),
                entity.getReason(),
                entity.getApprovedBy() != null ? entity.getApprovedBy().getId() : null,
                entity.getApprovedBy() != null ? entity.getApprovedBy().getFullName() : "SYSTEM"
        );
    }
}
