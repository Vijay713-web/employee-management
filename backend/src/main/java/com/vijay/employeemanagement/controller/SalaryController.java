package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.SalaryDTO;
import com.vijay.employeemanagement.service.PayrollService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {

    private final PayrollService payrollService;

    public SalaryController(PayrollService payrollService) {
        this.payrollService = payrollService;
    }

    @GetMapping("/employee/{id}")
    public ResponseEntity<ApiResponse<SalaryDTO>> getEmployeeSalary(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Employee salary details fetched", payrollService.getEmployeeSalary(id)));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getAllSalaries() {
        return ResponseEntity.ok(ApiResponse.success("All salary details fetched", payrollService.getAllSalaries()));
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<SalaryDTO>> updateSalary(@RequestBody SalaryDTO dto, Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Salary updated successfully", payrollService.updateSalary(dto, authentication.getName())));
    }

    @PostMapping("/bulk-increment")
    public ResponseEntity<ApiResponse<Void>> bulkIncrement(@RequestBody Map<String, Object> body, Authentication authentication) {
        double percentage = Double.parseDouble(body.get("percentage").toString());
        String department = body.get("department") != null ? body.get("department").toString() : null;
        payrollService.bulkIncrement(percentage, department, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Bulk increment applied successfully", null));
    }

    @GetMapping("/bank-transfer")
    public ResponseEntity<String> getBankTransferFile() {
        String csv = payrollService.generateBankTransferFile();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bank_transfer.csv")
                .contentType(MediaType.TEXT_PLAIN)
                .body(csv);
    }

    @GetMapping("/payslip/{employeeId}/{month}/{year}")
    public ResponseEntity<byte[]> getPayslipPdf(@PathVariable Long employeeId, @PathVariable int month, @PathVariable int year) {
        byte[] pdf = payrollService.generatePayslipPdf(employeeId, month, year);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "payslip_" + employeeId + "_" + month + "_" + year + ".pdf");
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }
}
