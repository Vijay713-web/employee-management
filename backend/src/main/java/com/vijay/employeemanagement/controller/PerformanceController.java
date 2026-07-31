package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.PerformanceDTO;
import com.vijay.employeemanagement.service.PerformanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/performance")
public class PerformanceController {

    private final PerformanceService performanceService;

    public PerformanceController(PerformanceService performanceService) {
        this.performanceService = performanceService;
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<List<PerformanceDTO>>> getEmployeeReviews(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Employee reviews fetched", performanceService.getEmployeeReviews(employeeId)));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<PerformanceDTO>>> getAllReviews() {
        return ResponseEntity.ok(ApiResponse.success("All reviews fetched", performanceService.getAllReviews()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PerformanceDTO>> createReview(@RequestBody PerformanceDTO dto, Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Performance review submitted", performanceService.createReview(dto, authentication.getName())));
    }
}
