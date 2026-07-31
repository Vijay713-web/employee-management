package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.LeaveDTO;
import com.vijay.employeemanagement.service.LeaveService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<LeaveDTO>> applyLeave(@Valid @RequestBody LeaveDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Leave applied successfully", leaveService.applyLeave(dto)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<LeaveDTO>>> getAllLeaves() {
        return ResponseEntity.ok(ApiResponse.success("All leaves fetched", leaveService.getAllLeaves()));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<LeaveDTO>>> getPendingLeaves() {
        return ResponseEntity.ok(ApiResponse.success("Pending leaves fetched", leaveService.getPendingLeaves()));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<List<LeaveDTO>>> getEmployeeLeaves(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Employee leaves fetched", leaveService.getEmployeeLeaves(employeeId)));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<LeaveDTO>> approveLeave(
            @PathVariable Long id,
            @RequestParam(required = false) String remarks,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Leave approved", leaveService.approveLeave(id, authentication.getName(), remarks)));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<LeaveDTO>> rejectLeave(
            @PathVariable Long id,
            @RequestParam(required = false) String remarks,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Leave rejected", leaveService.rejectLeave(id, authentication.getName(), remarks)));
    }
}
