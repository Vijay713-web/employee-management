package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.EmployeeDTO;
import com.vijay.employeemanagement.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EmployeeDTO>>> getAllEmployees() {
        return ResponseEntity.ok(ApiResponse.success("Employees fetched", employeeService.getAllEmployees()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeDTO>> getEmployeeById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Employee fetched", employeeService.getEmployeeById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EmployeeDTO>> createEmployee(@Valid @RequestBody EmployeeDTO dto, Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Employee created", employeeService.createEmployee(dto, authentication.getName())));
    }

    @PostMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> createEmployeesBulk(@RequestBody List<EmployeeDTO> dtos, Authentication authentication) {
        employeeService.bulkCreate(dtos, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Bulk employees created successfully", null));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeDTO>> updateEmployee(@PathVariable Long id, @Valid @RequestBody EmployeeDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Employee updated", employeeService.updateEmployee(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok(ApiResponse.success("Employee deleted", null));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<EmployeeDTO>>> searchEmployees(@RequestParam String query) {
        return ResponseEntity.ok(ApiResponse.success("Search results", employeeService.searchEmployees(query)));
    }
}
