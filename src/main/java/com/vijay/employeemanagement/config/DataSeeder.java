package com.vijay.employeemanagement.config;

import com.vijay.employeemanagement.model.Department;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.DepartmentRepository;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final EmployeeRepository empRepo;
    private final DepartmentRepository deptRepo;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository userRepo, EmployeeRepository empRepo,
                      DepartmentRepository deptRepo, PasswordEncoder encoder) {
        this.userRepo = userRepo;
        this.empRepo  = empRepo;
        this.deptRepo = deptRepo;
        this.encoder  = encoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedDepartments();
        seedEmployees();
    }

    /**
     * Seed credentials MATCH what login.html / auth.html show as demo creds:
     *   Admin  : admin@admin.com / 1234567890
     *   HR     : vijay@hr.com   / Vijay@2006
     * Roles are stored UPPERCASE so the frontend role checks (=== 'ADMIN') work.
     */
    private void seedUsers() {
        if (userRepo.count() > 0) return;
        userRepo.saveAll(List.of(
            new User("Admin User", "admin@admin.com",
                     encoder.encode("1234567890"), "ADMIN",
                     LocalDate.now().toString()),
            new User("Vijay Krishna M", "vijay@hr.com",
                     encoder.encode("Vijay@2006"), "HR",
                     LocalDate.now().toString())
        ));
        System.out.println("[DataSeeder] Users seeded.");
    }

    private void seedDepartments() {
        if (deptRepo.count() > 0) return;
        List<Department> depts = List.of(
            new Department("Engineering",           "Core software development team"),
            new Department("Design",                "UI/UX and product design"),
            new Department("Marketing",             "Brand, content, and growth"),
            new Department("Sales",                 "Revenue and partnerships"),
            new Department("HR",                    "People operations and culture"),
            new Department("Finance",               "Accounting and financial planning"),
            new Department("Operations",            "Business processes and logistics"),
            new Department("Legal",                 "Compliance and legal affairs"),
            new Department("IT & Infrastructure",   "Systems and cloud infrastructure"),
            new Department("Data Science",          "ML, analytics, and AI research"),
            new Department("Business Development",  "Strategic growth and partnerships"),
            new Department("Research & Development","Product innovation and R&D"),
            new Department("Quality Assurance",     "Testing and quality control"),
            new Department("Supply Chain",          "Procurement and logistics"),
            new Department("Customer Success",      "Client relations and support"),
            new Department("Product Management",    "Product roadmap and strategy"),
            new Department("Security",              "Cybersecurity and risk management"),
            new Department("DevOps",                "CI/CD pipelines and infrastructure"),
            new Department("Analytics",             "Business intelligence and insights"),
            new Department("Communications",        "PR, internal comms, and media"),
            new Department("AI & Machine Learning", "Artificial intelligence division")
        );
        deptRepo.saveAll(depts);
        System.out.println("[DataSeeder] Departments seeded.");
    }

    private void seedEmployees() {
        if (empRepo.count() > 0) return;
        List<Employee> employees = List.of(
            emp("Sarah Johnson",   "SJ", "sarah.j@ems.com",    "+1-555-0101", "Engineering",         "Senior Developer",      "Active",    95000.0, 4.8, "2022-03-15", "New York"),
            emp("Michael Chen",    "MC", "michael.c@ems.com",  "+1-555-0102", "Design",               "Lead UI Designer",      "Active",    82000.0, 4.6, "2021-07-22", "San Francisco"),
            emp("Priya Sharma",    "PS", "priya.s@ems.com",    "+1-555-0103", "Engineering",         "Backend Engineer",      "Active",    88000.0, 4.7, "2023-01-10", "Austin"),
            emp("James Wilson",    "JW", "james.w@ems.com",    "+1-555-0104", "Sales",                "Account Executive",     "Active",    72000.0, 4.3, "2022-06-01", "Chicago"),
            emp("Elena Rodriguez", "ER", "elena.r@ems.com",    "+1-555-0105", "Marketing",            "Marketing Manager",     "Active",    78000.0, 4.5, "2020-11-15", "Miami"),
            emp("David Kim",       "DK", "david.k@ems.com",    "+1-555-0106", "Engineering",         "DevOps Engineer",       "On Leave",  91000.0, 4.4, "2021-03-22", "Seattle"),
            emp("Aisha Patel",     "AP", "aisha.p@ems.com",    "+1-555-0107", "HR",                   "HR Specialist",         "Active",    65000.0, 4.6, "2022-09-05", "Boston"),
            emp("Robert Taylor",   "RT", "robert.t@ems.com",   "+1-555-0108", "Finance",              "Financial Analyst",     "Active",    85000.0, 4.2, "2021-12-01", "Denver"),
            emp("Lisa Thompson",   "LT", "lisa.t@ems.com",     "+1-555-0109", "Design",               "UX Researcher",         "Active",    76000.0, 4.5, "2023-04-10", "Portland"),
            emp("Carlos Mendez",   "CM", "carlos.m@ems.com",   "+1-555-0110", "Sales",                "Sales Manager",         "Active",    95000.0, 4.7, "2020-06-15", "Los Angeles"),
            emp("Emma Wright",     "EW", "emma.w@ems.com",     "+1-555-0111", "Marketing",            "Content Strategist",    "Active",    68000.0, 4.3, "2023-02-20", "Nashville"),
            emp("Daniel Park",     "DP", "daniel.p@ems.com",   "+1-555-0112", "Engineering",         "Full Stack Developer",  "Active",    87000.0, 4.6, "2022-01-15", "Atlanta"),
            emp("Sophie Martin",   "SM", "sophie.m@ems.com",   "+1-555-0113", "Finance",              "Senior Accountant",     "On Leave",  79000.0, 4.1, "2021-08-10", "Phoenix"),
            emp("Raj Gupta",       "RG", "raj.g@ems.com",      "+1-555-0114", "Engineering",         "ML Engineer",           "Active",   105000.0, 4.9, "2023-06-01", "San Jose"),
            emp("Amanda Foster",   "AF", "amanda.f@ems.com",   "+1-555-0115", "HR",                   "Talent Acquisition",    "Active",    62000.0, 4.4, "2022-11-01", "Charlotte"),
            emp("Kevin Liu",       "KL", "kevin.l@ems.com",    "+1-555-0116", "Design",               "Product Designer",      "Active",    80000.0, 4.5, "2021-05-18", "Denver"),
            emp("Maria Santos",    "MS", "maria.s@ems.com",    "+1-555-0117", "Marketing",            "Digital Marketing Lead","Active",    71000.0, 4.4, "2022-08-22", "Tampa"),
            emp("Thomas Brown",    "TB", "thomas.b@ems.com",   "+1-555-0118", "Sales",                "Business Dev Rep",      "Active",    68000.0, 4.2, "2023-03-15", "Dallas"),
            emp("Nina Kovacs",     "NK", "nina.k@ems.com",     "+1-555-0119", "Finance",              "Budget Analyst",        "Active",    77000.0, 4.3, "2022-07-08", "Minneapolis"),
            emp("Alex Turner",     "AT", "alex.t@ems.com",     "+1-555-0120", "AI & Machine Learning","AI Research Engineer",  "Active",   112000.0, 4.8, "2023-05-01", "Boston")
        );
        empRepo.saveAll(employees);
        System.out.println("[DataSeeder] Employees seeded.");
    }

    private Employee emp(String name, String initials, String email, String phone,
                         String dept, String role, String status,
                         double salary, double perf, String joined, String location) {
        Employee e = new Employee();
        e.setName(name); e.setInitials(initials); e.setEmail(email); e.setPhone(phone);
        e.setDept(dept); e.setRole(role); e.setStatus(status);
        e.setSalary(salary); e.setPerf(perf); e.setJoined(joined); e.setLocation(location);
        return e;
    }
}
