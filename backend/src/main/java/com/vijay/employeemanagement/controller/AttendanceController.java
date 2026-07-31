package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.AttendanceDTO;
import com.vijay.employeemanagement.service.AttendanceService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/{employeeId}/check-in")
    public ResponseEntity<ApiResponse<AttendanceDTO>> checkIn(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Checked in successfully", attendanceService.checkIn(employeeId)));
    }

    @PostMapping("/{employeeId}/check-out")
    public ResponseEntity<ApiResponse<AttendanceDTO>> checkOut(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Checked out successfully", attendanceService.checkOut(employeeId)));
    }

    @GetMapping("/today")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getTodayAttendance() {
        return ResponseEntity.ok(ApiResponse.success("Today's attendance list fetched", attendanceService.getAllAttendanceToday()));
    }

    @GetMapping("/{employeeId}/report")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getEmployeeReport(
            @PathVariable Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.success("Attendance report fetched", attendanceService.getEmployeeAttendance(employeeId, startDate, endDate)));
    }
}
