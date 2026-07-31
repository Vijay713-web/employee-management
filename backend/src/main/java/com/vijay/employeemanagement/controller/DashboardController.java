package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.DashboardStatsDTO;
import com.vijay.employeemanagement.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsDTO>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Dashboard metrics fetched", dashboardService.getStats()));
    }
}
