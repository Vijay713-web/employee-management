package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.ShiftDTO;
import com.vijay.employeemanagement.service.ShiftService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shifts")
public class ShiftController {

    private final ShiftService shiftService;

    public ShiftController(ShiftService shiftService) {
        this.shiftService = shiftService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ShiftDTO>>> getAllShifts() {
        return ResponseEntity.ok(ApiResponse.success("Shifts fetched successfully", shiftService.getAllShifts()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ShiftDTO>> createShift(@RequestBody ShiftDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Shift created successfully", shiftService.createShift(dto)));
    }
}
