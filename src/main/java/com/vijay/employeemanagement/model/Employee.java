package com.vijay.employeemanagement.model;

import jakarta.persistence.*;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String initials;
    private String email;
    private String phone;
    private String dept;
    private String role;
    private String status;
    private Double salary;
    private Double perf;
    private String joined;
    private String location;

    public Employee() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getInitials() { return initials; }
    public void setInitials(String initials) { this.initials = initials; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getDept() { return dept; }
    public void setDept(String dept) { this.dept = dept; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Double getSalary() { return salary; }
    public void setSalary(Double salary) { this.salary = salary; }
    public Double getPerf() { return perf; }
    public void setPerf(Double perf) { this.perf = perf; }
    public String getJoined() { return joined; }
    public void setJoined(String joined) { this.joined = joined; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}
