package com.vijay.employeemanagement.dto;

/**
 * Accepts all fields the frontend signup form sends:
 * name, email, password, phone, department, gender
 */
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private String department;
    private String gender;

    public String getName()       { return name;       }
    public void   setName(String name)             { this.name = name; }
    public String getEmail()      { return email;      }
    public void   setEmail(String email)           { this.email = email; }
    public String getPassword()   { return password;   }
    public void   setPassword(String password)     { this.password = password; }
    public String getPhone()      { return phone;      }
    public void   setPhone(String phone)           { this.phone = phone; }
    public String getDepartment() { return department; }
    public void   setDepartment(String department) { this.department = department; }
    public String getGender()     { return gender;     }
    public void   setGender(String gender)         { this.gender = gender; }
}
