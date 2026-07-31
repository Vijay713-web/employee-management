package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.LeaveDTO;
import com.vijay.employeemanagement.exception.ResourceNotFoundException;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.Leave;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.LeaveRepository;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final AuthService authService;

    public LeaveService(LeaveRepository leaveRepository, EmployeeRepository employeeRepository, AuthService authService) {
        this.leaveRepository = leaveRepository;
        this.employeeRepository = employeeRepository;
        this.authService = authService;
    }

    public LeaveDTO applyLeave(LeaveDTO dto) {
        Employee employee = employeeRepository.findById(dto.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        int days = (int) ChronoUnit.DAYS.between(dto.startDate(), dto.endDate()) + 1;

        // Leave Balance Rules:
        // Sick Leave: 12 days/year, Casual Leave: 8 days/year, Annual Leave: 15 days/year
        // Calculate taken leaves in this year
        List<Leave> taken = leaveRepository.findByEmployeeId(employee.getId());
        long approvedDays = taken.stream()
                .filter(l -> "APPROVED".equalsIgnoreCase(l.getStatus()) && l.getLeaveType().equalsIgnoreCase(dto.leaveType()))
                .mapToInt(Leave::getTotalDays)
                .sum();
        
        int maxAllowed = "SICK".equalsIgnoreCase(dto.leaveType()) ? 12 :
                         "CASUAL".equalsIgnoreCase(dto.leaveType()) ? 8 :
                         "ANNUAL".equalsIgnoreCase(dto.leaveType()) ? 15 : 100;

        if (approvedDays + days > maxAllowed) {
            throw new RuntimeException("Insufficient leave balance for type: " + dto.leaveType() + 
                                       ". Max allowed: " + maxAllowed + " days. Remaining: " + (maxAllowed - approvedDays) + " days.");
        }

        Leave leave = Leave.builder()
                .employee(employee)
                .leaveType(dto.leaveType())
                .startDate(dto.startDate())
                .endDate(dto.endDate())
                .totalDays(days)
                .reason(dto.reason())
                .status("PENDING")
                .build();

        return mapToDTO(leaveRepository.save(leave));
    }

    public List<LeaveDTO> getPendingLeaves() {
        return leaveRepository.findByStatus("PENDING").stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<LeaveDTO> getEmployeeLeaves(Long employeeId) {
        return leaveRepository.findByEmployeeId(employeeId).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<LeaveDTO> getAllLeaves() {
        return leaveRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public LeaveDTO approveLeave(Long id, String approverEmail, String remarks) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        User approver = authService.getCurrentUser(approverEmail);

        leave.setStatus("APPROVED");
        leave.setApprovedBy(approver);
        leave.setApprovalRemarks(remarks);

        return mapToDTO(leaveRepository.save(leave));
    }

    public LeaveDTO rejectLeave(Long id, String approverEmail, String remarks) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        User approver = authService.getCurrentUser(approverEmail);

        leave.setStatus("REJECTED");
        leave.setApprovedBy(approver);
        leave.setApprovalRemarks(remarks);

        return mapToDTO(leaveRepository.save(leave));
    }

    private LeaveDTO mapToDTO(Leave entity) {
        return new LeaveDTO(
                entity.getId(),
                entity.getEmployee().getId(),
                entity.getEmployee().getFirstName() + " " + entity.getEmployee().getLastName(),
                entity.getLeaveType(),
                entity.getStartDate(),
                entity.getEndDate(),
                entity.getTotalDays(),
                entity.getReason(),
                entity.getStatus(),
                entity.getApprovedBy() != null ? entity.getApprovedBy().getId() : null,
                entity.getApprovedBy() != null ? entity.getApprovedBy().getFullName() : "N/A",
                entity.getApprovalRemarks(),
                entity.getAppliedAt()
        );
    }
}
