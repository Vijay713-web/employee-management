package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeRepository repo;

    public EmployeeController(EmployeeRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Employee> getAll() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getById(@PathVariable Long id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Employee> create(@RequestBody Employee employee) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(employee));
    }

    @PostMapping({"/bulk", "/import"})
    public ResponseEntity<?> createBulk(@RequestBody List<Employee> employees) {
        if (employees == null || employees.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Employee dataset is empty"));
        }

        employees.forEach(employee -> employee.setId(null));
        List<Employee> saved = repo.saveAll(employees);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Employee dataset saved permanently",
                "count", saved.size(),
                "employees", saved
        ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employee> update(@PathVariable Long id, @RequestBody Employee updated) {
        return repo.findById(id).map(existing -> {
            if (updated.getName()     != null) existing.setName(updated.getName());
            if (updated.getInitials() != null) existing.setInitials(updated.getInitials());
            if (updated.getEmail()    != null) existing.setEmail(updated.getEmail());
            if (updated.getPhone()    != null) existing.setPhone(updated.getPhone());
            if (updated.getDept()     != null) existing.setDept(updated.getDept());
            if (updated.getRole()     != null) existing.setRole(updated.getRole());
            if (updated.getStatus()   != null) existing.setStatus(updated.getStatus());
            if (updated.getSalary()   != null) existing.setSalary(updated.getSalary());
            if (updated.getPerf()     != null) existing.setPerf(updated.getPerf());
            if (updated.getJoined()   != null) existing.setJoined(updated.getJoined());
            if (updated.getLocation() != null) existing.setLocation(updated.getLocation());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Employee deleted"));
    }
}
