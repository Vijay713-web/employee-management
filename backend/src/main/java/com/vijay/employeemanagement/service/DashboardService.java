package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.DashboardStatsDTO;
import com.vijay.employeemanagement.model.*;
import com.vijay.employeemanagement.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final SalaryRepository salaryRepository;

    public DashboardService(EmployeeRepository employeeRepository,
                            AttendanceRepository attendanceRepository,
                            LeaveRepository leaveRepository,
                            SalaryRepository salaryRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRepository = leaveRepository;
        this.salaryRepository = salaryRepository;
    }

    public DashboardStatsDTO getStats() {
        // Use seeded data reference date (July 9, 2024) for demo context
        LocalDate today = LocalDate.of(2024, 7, 9);

        // 1. Total active employees
        long totalEmployees = employeeRepository.findAll().stream()
                .filter(e -> "ACTIVE".equalsIgnoreCase(e.getStatus()))
                .count();

        // 2. Present today
        long presentCount = attendanceRepository.findByDate(today).stream()
                .filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()) || "LATE".equalsIgnoreCase(a.getStatus()))
                .count();

        // 3. On Leave today
        long leaveCount = leaveRepository.findAll().stream()
                .filter(l -> "APPROVED".equalsIgnoreCase(l.getStatus()) &&
                        !today.isBefore(l.getStartDate()) && !today.isAfter(l.getEndDate()))
                .count();

        // 4. Pending approvals
        long pendingApprovals = leaveRepository.findByStatus("PENDING").size();

        // 5. Total Payroll (sum of active salaries)
        double payrollTotal = employeeRepository.findAll().stream()
                .filter(e -> "ACTIVE".equalsIgnoreCase(e.getStatus()))
                .mapToDouble(emp -> {
                    return salaryRepository.findActiveSalaryAtDate(emp.getId(), today)
                            .map(Salary::getNetPay)
                            .orElse(emp.getBasicSalary() != null ? emp.getBasicSalary() * 1.5 : 35000.0);
                })
                .sum();

        return new DashboardStatsDTO(
                totalEmployees,
                presentCount,
                leaveCount,
                pendingApprovals,
                payrollTotal
        );
    }
}
