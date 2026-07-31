package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.AttendanceDTO;
import com.vijay.employeemanagement.exception.ResourceNotFoundException;
import com.vijay.employeemanagement.model.Attendance;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.Shift;
import com.vijay.employeemanagement.repository.AttendanceRepository;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.ShiftRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final ShiftRepository shiftRepository;

    public AttendanceService(AttendanceRepository attendanceRepository, 
                             EmployeeRepository employeeRepository,
                             ShiftRepository shiftRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.shiftRepository = shiftRepository;
    }

    public AttendanceDTO checkIn(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        LocalDate today = LocalDate.now();
        if (attendanceRepository.findTopByEmployeeIdAndDate(employeeId, today).isPresent()) {
            throw new RuntimeException("Already checked in today");
        }

        LocalTime now = LocalTime.now();
        
        // Rules: Late marking after 9:30 AM
        String status = now.isAfter(LocalTime.of(9, 30)) ? "LATE" : "PRESENT";

        // Assign active shift if found (default to GENERAL shift)
        Shift shift = shiftRepository.findByName("GENERAL")
                .orElseGet(() -> {
                    Shift newShift = Shift.builder()
                            .name("GENERAL")
                            .startTime(LocalTime.of(9, 0))
                            .endTime(LocalTime.of(17, 30))
                            .description("Default General Shift")
                            .build();
                    return shiftRepository.save(newShift);
                });

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .date(today)
                .checkInTime(now)
                .status(status)
                .shift(shift)
                .build();

        return mapToDTO(attendanceRepository.save(attendance));
    }

    public AttendanceDTO checkOut(Long employeeId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findTopByEmployeeIdAndDate(employeeId, today)
                .orElseThrow(() -> new ResourceNotFoundException("No check-in record found for today"));

        if (attendance.getCheckOutTime() != null) {
            throw new RuntimeException("Already checked out today");
        }

        LocalTime now = LocalTime.now();
        attendance.setCheckOutTime(now);

        Duration duration = Duration.between(attendance.getCheckInTime(), now);
        double hours = duration.toMinutes() / 60.0;
        attendance.setWorkingHours(Math.round(hours * 100.0) / 100.0);

        // Rules: >8 hours = Overtime
        if (hours > 8) {
            attendance.setOvertimeHours(Math.round((hours - 8) * 100.0) / 100.0);
        } else {
            attendance.setOvertimeHours(0.0);
        }

        return mapToDTO(attendanceRepository.save(attendance));
    }

    public List<AttendanceDTO> getEmployeeAttendance(Long employeeId, LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findMonthlyReport(employeeId, startDate, endDate)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAllAttendanceToday() {
        // Use seeded data reference date for demo context
        return attendanceRepository.findByDate(LocalDate.of(2024, 7, 9))
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private AttendanceDTO mapToDTO(Attendance entity) {
        return new AttendanceDTO(
                entity.getId(),
                entity.getEmployee().getId(),
                entity.getEmployee().getFirstName() + " " + entity.getEmployee().getLastName(),
                entity.getDate(),
                entity.getCheckInTime(),
                entity.getCheckOutTime(),
                entity.getStatus(),
                entity.getWorkingHours(),
                entity.getOvertimeHours(),
                entity.getShift() != null ? entity.getShift().getId() : null,
                entity.getShift() != null ? entity.getShift().getName() : "N/A"
        );
    }
}
