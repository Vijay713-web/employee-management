package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.PerformanceDTO;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.Performance;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.PerformanceRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PerformanceService {

    private final PerformanceRepository performanceRepository;
    private final EmployeeRepository employeeRepository;
    private final AuthService authService;

    public PerformanceService(PerformanceRepository performanceRepository,
                              EmployeeRepository employeeRepository,
                              AuthService authService) {
        this.performanceRepository = performanceRepository;
        this.employeeRepository = employeeRepository;
        this.authService = authService;
    }

    public List<PerformanceDTO> getEmployeeReviews(Long employeeId) {
        return performanceRepository.findByEmployeeIdOrderByReviewDateDesc(employeeId)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<PerformanceDTO> getAllReviews() {
        return performanceRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public PerformanceDTO createReview(PerformanceDTO dto, String reviewerEmail) {
        Employee employee = employeeRepository.findById(dto.employeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        User reviewer = authService.getCurrentUser(reviewerEmail);

        Performance performance = Performance.builder()
                .employee(employee)
                .reviewCycle(dto.reviewCycle())
                .selfRating(dto.selfRating())
                .managerRating(dto.managerRating())
                .strengths(dto.strengths())
                .improvements(dto.improvements())
                .finalScore(dto.finalScore())
                .reviewedBy(reviewer)
                .reviewDate(LocalDate.now())
                .build();

        return mapToDTO(performanceRepository.save(performance));
    }

    private PerformanceDTO mapToDTO(Performance entity) {
        return new PerformanceDTO(
                entity.getId(),
                entity.getEmployee().getId(),
                entity.getEmployee().getFirstName() + " " + entity.getEmployee().getLastName(),
                entity.getReviewCycle(),
                entity.getSelfRating(),
                entity.getManagerRating(),
                entity.getStrengths(),
                entity.getImprovements(),
                entity.getFinalScore(),
                entity.getReviewedBy() != null ? entity.getReviewedBy().getId() : null,
                entity.getReviewedBy() != null ? entity.getReviewedBy().getFullName() : "N/A",
                entity.getReviewDate()
        );
    }
}
