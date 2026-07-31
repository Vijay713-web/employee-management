package com.vijay.employeemanagement.config;

import com.vijay.employeemanagement.model.*;
import com.vijay.employeemanagement.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final ShiftRepository shiftRepository;
    private final HolidayRepository holidayRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final SalaryRepository salaryRepository;
    private final AssetRepository assetRepository;
    private final NotificationRepository notificationRepository;
    private final PerformanceRepository performanceRepository;
    private final TrainingRepository trainingRepository;
    private final ActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      EmployeeRepository employeeRepository,
                      DepartmentRepository departmentRepository,
                      ShiftRepository shiftRepository,
                      HolidayRepository holidayRepository,
                      AttendanceRepository attendanceRepository,
                      LeaveRepository leaveRepository,
                      SalaryRepository salaryRepository,
                      AssetRepository assetRepository,
                      NotificationRepository notificationRepository,
                      PerformanceRepository performanceRepository,
                      TrainingRepository trainingRepository,
                      ActivityLogRepository activityLogRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.shiftRepository = shiftRepository;
        this.holidayRepository = holidayRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRepository = leaveRepository;
        this.salaryRepository = salaryRepository;
        this.assetRepository = assetRepository;
        this.notificationRepository = notificationRepository;
        this.performanceRepository = performanceRepository;
        this.trainingRepository = trainingRepository;
        this.activityLogRepository = activityLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.existsByEmail("admin@technova.com")) {
            System.out.println("TechNova Solutions database already seeded. Skipping seeder.");
            return;
        }

        System.out.println("Seeding database for TechNova Solutions...");

        // 1. Seed Shifts
        Shift generalShift = Shift.builder()
                .name("GENERAL")
                .startTime(LocalTime.of(9, 0))
                .endTime(LocalTime.of(18, 0))
                .description("General Shift (9 AM - 6 PM)")
                .build();
        Shift ukShift = Shift.builder()
                .name("UK Shift")
                .startTime(LocalTime.of(13, 0))
                .endTime(LocalTime.of(22, 0))
                .description("UK Shift (1 PM - 10 PM)")
                .build();
        shiftRepository.save(generalShift);
        shiftRepository.save(ukShift);

        // 2. Seed Departments (We will update heads later)
        Department deptIT = departmentRepository.save(Department.builder().name("IT").code("DEPT-IT").budget(5000000.0).employeeCount(22).build());
        Department deptHR = departmentRepository.save(Department.builder().name("HR").code("DEPT-HR").budget(1000000.0).employeeCount(5).build());
        Department deptFinance = departmentRepository.save(Department.builder().name("Finance").code("DEPT-FIN").budget(1200000.0).employeeCount(6).build());
        Department deptSales = departmentRepository.save(Department.builder().name("Sales").code("DEPT-SALES").budget(2000000.0).employeeCount(12).build());
        Department deptMarketing = departmentRepository.save(Department.builder().name("Marketing").code("DEPT-MKT").budget(800000.0).employeeCount(4).build());
        Department deptOps = departmentRepository.save(Department.builder().name("Operations").code("DEPT-OPS").budget(600000.0).employeeCount(3).build());

        // 3. Seed Indian Holidays 2026
        List<Holiday> holidays = Arrays.asList(
                Holiday.builder().name("Republic Day").date(LocalDate.of(2026, 1, 26)).type("NATIONAL").description("Republic Day").build(),
                Holiday.builder().name("Maha Shivaratri").date(LocalDate.of(2026, 2, 15)).type("OPTIONAL").description("Shivaratri").build(),
                Holiday.builder().name("Holi").date(LocalDate.of(2026, 3, 4)).type("NATIONAL").description("Festival of Colors").build(),
                Holiday.builder().name("Ugadi").date(LocalDate.of(2026, 3, 19)).type("NATIONAL").description("Telugu New Year").build(),
                Holiday.builder().name("Good Friday").date(LocalDate.of(2026, 4, 3)).type("NATIONAL").description("Good Friday").build(),
                Holiday.builder().name("May Day").date(LocalDate.of(2026, 5, 1)).type("NATIONAL").description("International Workers' Day").build(),
                Holiday.builder().name("Bakrid / Eid al-Adha").date(LocalDate.of(2026, 5, 27)).type("NATIONAL").description("Islamic Festival").build(),
                Holiday.builder().name("Independence Day").date(LocalDate.of(2026, 8, 15)).type("NATIONAL").description("79th Independence Day").build(),
                Holiday.builder().name("Ganesh Chaturthi").date(LocalDate.of(2026, 9, 14)).type("NATIONAL").description("Vinayaka Chavithi").build(),
                Holiday.builder().name("Gandhi Jayanti").date(LocalDate.of(2026, 10, 2)).type("NATIONAL").description("Gandhi Jayanti").build(),
                Holiday.builder().name("Dussehra").date(LocalDate.of(2026, 10, 20)).type("NATIONAL").description("Vijayadashami").build(),
                Holiday.builder().name("Diwali").date(LocalDate.of(2026, 11, 8)).type("NATIONAL").description("Deepavali").build(),
                Holiday.builder().name("Christmas").date(LocalDate.of(2026, 12, 25)).type("NATIONAL").description("Christmas Day").build()
        );
        holidayRepository.saveAll(holidays);

        // Define raw employee seed data
        List<RawEmp> rawEmps = getRawEmployees();
        Map<String, Employee> employeeMap = new LinkedHashMap<>();
        Map<String, User> userMap = new HashMap<>();

        // Create Users & Employees
        for (RawEmp raw : rawEmps) {
            // Encode password
            String encodedPassword = passwordEncoder.encode(raw.password);

            // Create User
            User user = User.builder()
                    .fullName(raw.fullName())
                    .email(raw.email)
                    .password(encodedPassword)
                    .role(raw.role)
                    .department(raw.dept)
                    .enabled(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            user = userRepository.save(user);
            userMap.put(raw.email, user);

            // Create Employee
            LocalDate dob = LocalDate.parse(raw.dob);
            LocalDate joining = LocalDate.parse(raw.joiningDate);
            String gender = raw.gender;
            String blood = raw.bloodGroup;
            String marital = (dob.getYear() < 1995) ? "MARRIED" : "SINGLE";

            // Address
            String area = raw.area;
            String currentAddress = String.format("Flat 302, Cyber Heights, %s, Hyderabad", area);
            String permanentAddress = String.format("H.No 4-12/A, Gandhi Nagar, %s, Hyderabad", area);

            // Bank Name based on index
            int index = Integer.parseInt(raw.code.substring(3));
            String bankName = (index % 3 == 0) ? "ICICI Bank" : (index % 3 == 1) ? "HDFC Bank" : "SBI";
            String accountNum = String.format("309876543%03d", index);
            String ifsc = bankName.equals("HDFC Bank") ? "HDFC0001234" : bankName.equals("ICICI Bank") ? "ICIC0005678" : "SBIN0009012";

            // Skills
            String skills = getSkillsForDept(raw.dept);

            // Education
            String degree = raw.dept.equals("IT") ? "B.Tech" : raw.dept.equals("HR") || raw.dept.equals("Sales") || raw.dept.equals("Marketing") ? "MBA" : "MCA";
            String uni = (index % 2 == 0) ? "JNTU Hyderabad" : "Osmania University";
            int yop = joining.getYear() - 2;

            Employee emp = Employee.builder()
                    .employeeCode(raw.code)
                    .firstName(raw.firstName)
                    .lastName(raw.lastName)
                    .email(raw.email)
                    .phone(String.format("9876543%03d", index))
                    .alternatePhone(String.format("8765432%03d", index))
                    .dateOfBirth(dob)
                    .gender(gender)
                    .bloodGroup(blood)
                    .maritalStatus(marital)
                    .aadharNumber(String.format("400030002%03d", index))
                    .panNumber(String.format("ABCDE%04dF", 1000 + index))
                    .currentAddress(currentAddress)
                    .permanentAddress(permanentAddress)
                    .city("Hyderabad")
                    .state("Telangana")
                    .pincode("500081")
                    .country("India")
                    .emergencyContactName(gender.equals("Male") ? "Sujatha (Mother)" : "Krishna (Father)")
                    .emergencyContactPhone(String.format("9000800%03d", index))
                    .department(raw.dept)
                    .designation(raw.designation)
                    .joiningDate(joining)
                    .confirmationDate(joining.plusMonths(6))
                    .probationPeriod(6)
                    .employmentType("FULL_TIME")
                    .status("ACTIVE")
                    .bankName(bankName)
                    .accountNumber(accountNum)
                    .ifscCode(ifsc)
                    .branch(area)
                    .skills(skills)
                    .highestQualification(degree)
                    .university(uni)
                    .yearOfPassing(yop)
                    .previousExperience((double) (joining.getYear() - yop - 1))
                    .previousCompany("TechNext Solutions")
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            // Set employee specific CTC salary structures
            double monthlyCTC = raw.ctc / 12.0;
            double basic = monthlyCTC * 0.40;
            double hra = monthlyCTC * 0.20;
            double da = monthlyCTC * 0.10;
            double medical = 1250.0;
            double special = monthlyCTC - (basic + hra + da + medical);
            emp.setBasicSalary(basic);
            emp.setHra(hra);
            emp.setDa(da);
            emp.setMedicalAllowance(medical);
            emp.setSpecialAllowance(special);

            emp = employeeRepository.save(emp);
            employeeMap.put(raw.code, emp);
        }

        // Set Reporting Managers and Department Heads
        // IT manager: Vikram Reddy (EMP051)
        // Sales manager: Sneha Gupta (EMP032)
        // Finance manager: Karthik Iyer (EMP043)
        // HR manager: Priya Sharma (EMP035)
        // Marketing Manager: Shalini Gupta (EMP044) - acts as manager
        // Operations Manager: Prakash Rao (EMP048) - acts as manager
        Employee itMgr = employeeMap.get("EMP051");
        Employee salesMgr = employeeMap.get("EMP032");
        Employee finMgr = employeeMap.get("EMP043");
        Employee hrMgr = employeeMap.get("EMP035");
        Employee mktMgr = employeeMap.get("EMP044");
        Employee opsMgr = employeeMap.get("EMP048");
        Employee ceoAdmin = employeeMap.get("EMP052");

        for (Employee emp : employeeRepository.findAll()) {
            if (emp.getEmployeeCode().equals("EMP052")) {
                emp.setReportingManager(null); // CEO reports to none
            } else if (emp.getDepartment().equals("IT") && !emp.getEmployeeCode().equals("EMP051")) {
                emp.setReportingManager(itMgr);
            } else if (emp.getDepartment().equals("Sales") && !emp.getEmployeeCode().equals("EMP032")) {
                emp.setReportingManager(salesMgr);
            } else if (emp.getDepartment().equals("Finance") && !emp.getEmployeeCode().equals("EMP043")) {
                emp.setReportingManager(finMgr);
            } else if (emp.getDepartment().equals("HR") && !emp.getEmployeeCode().equals("EMP035") && !emp.getEmployeeCode().equals("EMP036") && !emp.getEmployeeCode().equals("EMP037")) {
                emp.setReportingManager(hrMgr);
            } else if (emp.getDepartment().equals("HR") && (emp.getEmployeeCode().equals("EMP036") || emp.getEmployeeCode().equals("EMP037"))) {
                emp.setReportingManager(hrMgr); // HR team members report to HR manager Priya
            } else if (emp.getDepartment().equals("Marketing") && !emp.getEmployeeCode().equals("EMP044")) {
                emp.setReportingManager(mktMgr);
            } else if (emp.getDepartment().equals("Operations") && !emp.getEmployeeCode().equals("EMP048")) {
                emp.setReportingManager(opsMgr);
            } else {
                // Managers report to CEO
                emp.setReportingManager(ceoAdmin);
            }
            employeeRepository.save(emp);
        }

        // Update Department Heads
        deptIT.setHead(itMgr); departmentRepository.save(deptIT);
        deptSales.setHead(salesMgr); departmentRepository.save(deptSales);
        deptFinance.setHead(finMgr); departmentRepository.save(deptFinance);
        deptHR.setHead(hrMgr); departmentRepository.save(deptHR);
        deptMarketing.setHead(mktMgr); departmentRepository.save(deptMarketing);
        deptOps.setHead(opsMgr); departmentRepository.save(deptOps);

        // 4. Seed Salaries table (active salaries)
        for (Employee emp : employeeRepository.findAll()) {
            double basic = emp.getBasicSalary();
            double hra = emp.getHra();
            double da = emp.getDa();
            double medical = emp.getMedicalAllowance();
            double special = emp.getSpecialAllowance();
            double pf = basic * 0.12;
            double pt = 200.0;
            double gross = basic + hra + da + medical + special;
            double annualCTC = gross * 12.0;
            double tds = annualCTC >= 1000000.0 ? gross * 0.08 : annualCTC >= 700000.0 ? gross * 0.05 : 0.0;
            double netPay = gross - (pf + pt + tds);

            Salary salary = Salary.builder()
                    .employee(emp)
                    .basicSalary(basic)
                    .hra(hra)
                    .da(da)
                    .medicalAllowance(medical)
                    .specialAllowance(special)
                    .bonus(0.0)
                    .pf(pf)
                    .professionalTax(pt)
                    .tds(tds)
                    .otherDeductions(0.0)
                    .netPay(netPay)
                    .effectiveFrom(emp.getJoiningDate())
                    .salaryStructure("STANDARD")
                    .updatedBy(userMap.get("admin@technova.com"))
                    .remarks("Pre-loaded TechNova standard salary structure.")
                    .build();
            salaryRepository.save(salary);
        }

        // 5. Seed Attendance Data (Last 7 working days)
        // July 1-5 and July 8-9, 2024
        List<LocalDate> workDays = Arrays.asList(
                LocalDate.of(2024, 7, 1), // Monday
                LocalDate.of(2024, 7, 2), // Tuesday
                LocalDate.of(2024, 7, 3), // Wednesday
                LocalDate.of(2024, 7, 4), // Thursday
                LocalDate.of(2024, 7, 5), // Friday
                LocalDate.of(2024, 7, 8), // Monday
                LocalDate.of(2024, 7, 9)  // Tuesday (Today in context)
        );

        for (LocalDate date : workDays) {
            for (Employee emp : employeeRepository.findAll()) {
                String code = emp.getEmployeeCode();
                LocalTime checkIn = null;
                LocalTime checkOut = null;
                String status = "PRESENT";
                double workingHours = 9.0;
                double overtime = 0.0;

                // Specific Scenarios:
                // 1. Ravi Teja (EMP001): Present all 7 days, check-in 8:45-8:55 AM, check-out 5:45-6:15 PM
                if (code.equals("EMP001")) {
                    checkIn = LocalTime.of(8, 45 + (date.getDayOfMonth() % 11)); // max 45 + 10 = 55
                    checkOut = (date.getDayOfMonth() % 2 == 0) ?
                            LocalTime.of(17, 45 + (date.getDayOfMonth() % 15)) : // max 45 + 14 = 59
                            LocalTime.of(18, date.getDayOfMonth() % 16); // max 15
                }
                // 2. Ananya Singh (EMP002): Late on July 1 (Monday) - 10:15 AM, rest on time
                else if (code.equals("EMP002")) {
                    if (date.equals(LocalDate.of(2024, 7, 1))) {
                        checkIn = LocalTime.of(10, 15);
                        checkOut = LocalTime.of(18, 0);
                        status = "HALF_DAY";
                        workingHours = 7.75;
                    } else {
                        checkIn = LocalTime.of(8, 55);
                        checkOut = LocalTime.of(18, 0);
                    }
                }
                // 3. Mohammed Farhan (EMP003): On leave July 4-5 (Sick Leave) - do not seed attendance
                else if (code.equals("EMP003") && (date.equals(LocalDate.of(2024, 7, 4)) || date.equals(LocalDate.of(2024, 7, 5)))) {
                    continue; // Skip attendance records for leave days
                }
                // 4. Priyanka Das (EMP024): Absent July 3 (Wednesday) - No check-in
                else if (code.equals("EMP024") && date.equals(LocalDate.of(2024, 7, 3))) {
                    status = "ABSENT";
                    workingHours = 0.0;
                }
                // 5. Lakshmi Nair (EMP006): Half-day July 2 - Check-out at 1:30 PM (check-in 9:00 AM)
                else if (code.equals("EMP006") && date.equals(LocalDate.of(2024, 7, 2))) {
                    checkIn = LocalTime.of(9, 0);
                    checkOut = LocalTime.of(13, 30);
                    status = "HALF_DAY";
                    workingHours = 4.5;
                }
                // 6. David Kumar (EMP005): Overtime July 8 - Check-out at 8:30 PM
                else if (code.equals("EMP005") && date.equals(LocalDate.of(2024, 7, 8))) {
                    checkIn = LocalTime.of(9, 0);
                    checkOut = LocalTime.of(20, 30);
                    status = "PRESENT";
                    workingHours = 11.5;
                    overtime = 3.5;
                }
                // 7. Suresh Babu (EMP007): Late 3 times this month (July 1, July 3, July 8)
                else if (code.equals("EMP007") && (date.equals(LocalDate.of(2024, 7, 1)) || date.equals(LocalDate.of(2024, 7, 3)) || date.equals(LocalDate.of(2024, 7, 8)))) {
                    checkIn = LocalTime.of(9, 45);
                    checkOut = LocalTime.of(18, 0);
                    status = "LATE";
                    workingHours = 8.25;
                }
                // Default rule-based status generation (90% PRESENT, 5% LATE, 3% ABSENT/LEAVE)
                else {
                    int dayHash = Math.abs(emp.getEmployeeCode().hashCode() + date.getDayOfMonth());
                    int type = dayHash % 20;
                    if (type < 17) {
                        // Present (check-in before 9:15)
                        checkIn = (dayHash % 2 == 0) ?
                                LocalTime.of(8, 45 + (dayHash % 15)) : // max 45 + 14 = 59
                                LocalTime.of(9, dayHash % 15); // max 14
                        checkOut = LocalTime.of(18, 0);
                        status = "PRESENT";
                    } else if (type == 17) {
                        // Late (9:15-10:00 AM)
                        checkIn = LocalTime.of(9, 20 + (dayHash % 30));
                        checkOut = LocalTime.of(18, 0);
                        status = "LATE";
                        workingHours = 8.6;
                    } else if (type == 18) {
                        // Half day (> 10:00 AM)
                        checkIn = LocalTime.of(10, 15);
                        checkOut = LocalTime.of(18, 0);
                        status = "HALF_DAY";
                        workingHours = 7.75;
                    } else {
                        // Absent
                        status = "ABSENT";
                        workingHours = 0.0;
                    }
                }

                if (!status.equals("ABSENT")) {
                    Attendance attendance = Attendance.builder()
                            .employee(emp)
                            .date(date)
                            .checkInTime(checkIn)
                            .checkOutTime(checkOut != null ? checkOut : LocalTime.of(18, 0))
                            .status(status)
                            .workingHours(workingHours)
                            .overtimeHours(overtime)
                            .shift(generalShift)
                            .build();
                    attendanceRepository.save(attendance);
                } else {
                    Attendance attendance = Attendance.builder()
                            .employee(emp)
                            .date(date)
                            .status("ABSENT")
                            .workingHours(0.0)
                            .overtimeHours(0.0)
                            .shift(generalShift)
                            .build();
                    attendanceRepository.save(attendance);
                }
            }
        }

        // 6. Seed Leave Balances & Requests
        // Leave types: SICK, CASUAL, ANNUAL
        for (Employee emp : employeeRepository.findAll()) {
            int index = Integer.parseInt(emp.getEmployeeCode().substring(3));
            int sickUsed = index % 7;
            int casualUsed = index % 5;
            int annualUsed = index % 9;

            if (sickUsed > 0) {
                leaveRepository.save(Leave.builder()
                        .employee(emp)
                        .leaveType("SICK")
                        .startDate(LocalDate.of(2024, 5, 10))
                        .endDate(LocalDate.of(2024, 5, 10 + sickUsed - 1))
                        .totalDays(sickUsed)
                        .reason("Recovery from seasonal fever")
                        .status("APPROVED")
                        .approvedBy(userMap.get("admin@technova.com"))
                        .approvalRemarks("Approved")
                        .appliedAt(LocalDateTime.of(2024, 5, 8, 9, 0))
                        .build());
            }
            if (casualUsed > 0) {
                leaveRepository.save(Leave.builder()
                        .employee(emp)
                        .leaveType("CASUAL")
                        .startDate(LocalDate.of(2024, 4, 15))
                        .endDate(LocalDate.of(2024, 4, 15 + casualUsed - 1))
                        .totalDays(casualUsed)
                        .reason("Personal work at home town")
                        .status("APPROVED")
                        .approvedBy(userMap.get("admin@technova.com"))
                        .approvalRemarks("Approved")
                        .appliedAt(LocalDateTime.of(2024, 4, 12, 10, 30))
                        .build());
            }
            if (annualUsed > 0) {
                leaveRepository.save(Leave.builder()
                        .employee(emp)
                        .leaveType("ANNUAL")
                        .startDate(LocalDate.of(2024, 6, 12))
                        .endDate(LocalDate.of(2024, 6, 12 + annualUsed - 1))
                        .totalDays(annualUsed)
                        .reason("Vacation with family")
                        .status("APPROVED")
                        .approvedBy(userMap.get("admin@technova.com"))
                        .approvalRemarks("Approved, enjoy your vacation")
                        .appliedAt(LocalDateTime.of(2024, 6, 5, 11, 20))
                        .build());
            }
        }

        // PENDING APPROVALS
        // 1. Keerthi Reddy (EMP004) - Casual Leave - July 15-16, 2024 (2 days) - Reason: "Personal work" - Pending with Vikram Reddy
        leaveRepository.save(Leave.builder()
                .employee(employeeMap.get("EMP004"))
                .leaveType("CASUAL")
                .startDate(LocalDate.of(2024, 7, 15))
                .endDate(LocalDate.of(2024, 7, 16))
                .totalDays(2)
                .reason("Personal work")
                .status("PENDING")
                .appliedAt(LocalDateTime.of(2024, 7, 7, 10, 0))
                .build());

        // 2. Amit Trivedi (EMP023) - Annual Leave - July 22-26, 2024 (5 days) - Reason: "Family vacation" - Pending with Sneha Gupta
        leaveRepository.save(Leave.builder()
                .employee(employeeMap.get("EMP023"))
                .leaveType("ANNUAL")
                .startDate(LocalDate.of(2024, 7, 22))
                .endDate(LocalDate.of(2024, 7, 26))
                .totalDays(5)
                .reason("Family vacation")
                .status("PENDING")
                .appliedAt(LocalDateTime.of(2024, 7, 6, 14, 30))
                .build());

        // 3. Mounika Reddy (EMP046) - Sick Leave - July 10, 2024 (1 day) - Reason: "Fever and cold" - Pending with Shalini Gupta
        leaveRepository.save(Leave.builder()
                .employee(employeeMap.get("EMP046"))
                .leaveType("SICK")
                .startDate(LocalDate.of(2024, 7, 10))
                .endDate(LocalDate.of(2024, 7, 10))
                .totalDays(1)
                .reason("Fever and cold")
                .status("PENDING")
                .appliedAt(LocalDateTime.of(2024, 7, 8, 17, 15))
                .build());

        // APPROVED RECENTLY
        // 4. David Kumar (EMP005) - Casual Leave - July 5, 2024 (1 day) - Approved by Vikram Reddy
        leaveRepository.save(Leave.builder()
                .employee(employeeMap.get("EMP005"))
                .leaveType("CASUAL")
                .startDate(LocalDate.of(2024, 7, 5))
                .endDate(LocalDate.of(2024, 7, 5))
                .totalDays(1)
                .reason("Personal work")
                .status("APPROVED")
                .approvedBy(userMap.get("vikram.reddy@technova.com"))
                .approvalRemarks("Approved. Handover critical tasks.")
                .appliedAt(LocalDateTime.of(2024, 7, 3, 9, 30))
                .build());

        // 5. Neha Kapoor (EMP022) - Annual Leave - July 1-3, 2024 (3 days) - Approved by Sneha Gupta
        leaveRepository.save(Leave.builder()
                .employee(employeeMap.get("EMP022"))
                .leaveType("ANNUAL")
                .startDate(LocalDate.of(2024, 7, 1))
                .endDate(LocalDate.of(2024, 7, 3))
                .totalDays(3)
                .reason("Attending cousin wedding")
                .status("APPROVED")
                .approvedBy(userMap.get("sneha.gupta@technova.com"))
                .approvalRemarks("Approved. Enjoy your leaves.")
                .appliedAt(LocalDateTime.of(2024, 6, 25, 11, 0))
                .build());

        // 7. Seed Assets
        for (Employee emp : employeeRepository.findAll()) {
            int index = Integer.parseInt(emp.getEmployeeCode().substring(3));
            String code = emp.getEmployeeCode();

            // All employees get MX Master Mouse & ID Card
            assetRepository.save(Asset.builder()
                    .assetCode("AST-MSE-" + code)
                    .assetType("MOUSE")
                    .make("Logitech")
                    .model("MX Master 3S")
                    .serialNumber("LOGIMS" + index + "XYZ")
                    .assignedTo(emp)
                    .assignedDate(emp.getJoiningDate())
                    .conditionStatus("GOOD")
                    .status("ASSIGNED")
                    .build());

            assetRepository.save(Asset.builder()
                    .assetCode("AST-IDC-" + code)
                    .assetType("ID_CARD")
                    .make("TechNova")
                    .model("RFID RFID-V2")
                    .serialNumber("TNC" + index + "IDC")
                    .assignedTo(emp)
                    .assignedDate(emp.getJoiningDate())
                    .conditionStatus("NEW")
                    .status("ASSIGNED")
                    .build());

            // IT + Managers get Laptops & Monitors
            if (emp.getDepartment().equals("IT") || emp.getDesignation().contains("Manager") || emp.getEmployeeCode().equals("EMP052")) {
                boolean isMac = index % 4 == 0 || emp.getEmployeeCode().equals("EMP052");
                assetRepository.save(Asset.builder()
                        .assetCode("AST-LAP-" + code)
                        .assetType("LAPTOP")
                        .make(isMac ? "Apple" : "Dell")
                        .model(isMac ? "MacBook Pro M3 14\"" : "Latitude 5430")
                        .serialNumber((isMac ? "APLLAP" : "DELLAP") + index + "SER")
                        .assignedTo(emp)
                        .assignedDate(emp.getJoiningDate())
                        .conditionStatus("GOOD")
                        .status("ASSIGNED")
                        .build());

                if (emp.getDepartment().equals("IT")) {
                    assetRepository.save(Asset.builder()
                            .assetCode("AST-MON-" + code)
                            .assetType("MONITOR")
                            .make("Dell")
                            .model("27\" 4K UltraSharp U2723QE")
                            .serialNumber("DELMON" + index + "MON")
                            .assignedTo(emp)
                            .assignedDate(emp.getJoiningDate())
                            .conditionStatus("GOOD")
                            .status("ASSIGNED")
                            .build());
                }
            }

            // Sales Team + Managers get Phones
            if (emp.getDepartment().equals("Sales") || emp.getDesignation().contains("Manager") || emp.getEmployeeCode().equals("EMP052")) {
                assetRepository.save(Asset.builder()
                        .assetCode("AST-PHN-" + code)
                        .assetType("PHONE")
                        .make("Apple")
                        .model("iPhone 15 128GB")
                        .serialNumber("APLPHN" + index + "PHN")
                        .assignedTo(emp)
                        .assignedDate(emp.getJoiningDate())
                        .conditionStatus("GOOD")
                        .status("ASSIGNED")
                        .build());
            }
        }

        // 8. Seed Notifications
        User davidUser = userMap.get("david.k@technova.com");

        if (davidUser != null) {
            notificationRepository.save(Notification.builder()
                    .user(davidUser)
                    .title("Leave Request Approved")
                    .message("Your casual leave request for July 5, 2024 has been approved by Vikram Reddy.")
                    .type("LEAVE")
                    .isRead(false)
                    .build());
        }

        for (User user : userRepository.findAll()) {
            notificationRepository.save(Notification.builder()
                    .user(user)
                    .title("Salary Credited")
                    .message("Your salary for the month of June 2024 has been credited to your bank account.")
                    .type("SALARY")
                    .isRead(true)
                    .build());

            notificationRepository.save(Notification.builder()
                    .user(user)
                    .title("Upcoming Holiday")
                    .message("Independence Day on August 15, 2024 is declared a company holiday.")
                    .type("SYSTEM")
                    .isRead(false)
                    .build());
        }

        // Seed some custom notifications for IT department
        // 9. Seed Performance Appraisals
        User adminUser = userMap.get("admin@technova.com");
        User vikramManager = userMap.get("vikram.reddy@technova.com");
        User snehaManager = userMap.get("sneha.gupta@technova.com");

        if (adminUser != null && employeeMap.containsKey("EMP001")) {
            List<Performance> reviews = Arrays.asList(
                    Performance.builder().employee(employeeMap.get("EMP001")).reviewCycle("2026 Q1").selfRating(5.0).managerRating(5.0).strengths("Architectural excellence, microservices optimization, technical leadership").improvements("Contribute to internal tech talks and blogs").finalScore(5.0).reviewedBy(adminUser).reviewDate(LocalDate.of(2026, 3, 30)).build(),
                    Performance.builder().employee(employeeMap.get("EMP002")).reviewCycle("2026 Q1").selfRating(4.0).managerRating(5.0).strengths("Frontend UI design, React performance, UX accessibility").improvements("Explore server-side rendering with Next.js").finalScore(4.5).reviewedBy(vikramManager).reviewDate(LocalDate.of(2026, 3, 29)).build(),
                    Performance.builder().employee(employeeMap.get("EMP003")).reviewCycle("2026 Q1").selfRating(4.0).managerRating(4.0).strengths("Spring Boot REST API development, DB schema optimization").improvements("Increase automated unit test coverage").finalScore(4.0).reviewedBy(vikramManager).reviewDate(LocalDate.of(2026, 3, 28)).build(),
                    Performance.builder().employee(employeeMap.get("EMP021")).reviewCycle("2026 Q1").selfRating(5.0).managerRating(4.0).strengths("Exceeded Q1 sales target by 130%, enterprise client onboarding").improvements("Focus on cross-selling cloud solutions").finalScore(4.5).reviewedBy(snehaManager).reviewDate(LocalDate.of(2026, 3, 25)).build(),
                    Performance.builder().employee(employeeMap.get("EMP035")).reviewCycle("2026 Q1").selfRating(4.0).managerRating(5.0).strengths("Streamlined HR recruitment process, employee engagement initiatives").improvements("Automate onboarding workflows").finalScore(4.5).reviewedBy(adminUser).reviewDate(LocalDate.of(2026, 3, 26)).build(),
                    Performance.builder().employee(employeeMap.get("EMP038")).reviewCycle("2026 Q1").selfRating(4.0).managerRating(4.0).strengths("Financial auditing, tax compliance, budget forecasting").improvements("Implement automated payroll scripts").finalScore(4.0).reviewedBy(adminUser).reviewDate(LocalDate.of(2026, 3, 27)).build()
            );
            performanceRepository.saveAll(reviews);
        }

        // 10. Seed Training Programs
        if (employeeMap.containsKey("EMP001")) {
            Training t1 = Training.builder().title("AWS Cloud Solutions Architect").description("Comprehensive training on AWS IAM, EC2, Lambda, S3, RDS, and cloud security best practices.").trainer("AWS Certified Master Trainer").startDate(LocalDate.of(2026, 2, 1)).endDate(LocalDate.of(2026, 3, 15)).completionStatus("IN_PROGRESS").enrolledEmployees(new HashSet<>(Arrays.asList(employeeMap.get("EMP001"), employeeMap.get("EMP002"), employeeMap.get("EMP003")))).build();
            Training t2 = Training.builder().title("Advanced React & Modern Web Performance").description("Deep dive into React 18 Concurrent Rendering, Zustand State Management, Tailwind CSS, and Web Vitals.").trainer("Dan Abramov Tech Lead").startDate(LocalDate.of(2026, 3, 1)).endDate(LocalDate.of(2026, 4, 15)).completionStatus("IN_PROGRESS").enrolledEmployees(new HashSet<>(Arrays.asList(employeeMap.get("EMP002"), employeeMap.get("EMP004"), employeeMap.get("EMP020")))).build();
            Training t3 = Training.builder().title("CyberSecurity & Data Privacy (GDPR/SOC2)").description("Mandatory enterprise compliance training covering zero-trust security, encryption, and GDPR standards.").trainer("CISO Security Office").startDate(LocalDate.of(2026, 1, 10)).endDate(LocalDate.of(2026, 1, 25)).completionStatus("COMPLETED").enrolledEmployees(new HashSet<>(employeeRepository.findAll().subList(0, 15))).build();
            Training t4 = Training.builder().title("Agile Scrum Master Certification").description("Interactive workshop on sprint planning, backlog grooming, retrospective metrics, and Kanban.").trainer("Agile Transformation Practice").startDate(LocalDate.of(2026, 4, 5)).endDate(LocalDate.of(2026, 4, 20)).completionStatus("PLANNED").enrolledEmployees(new HashSet<>(Arrays.asList(employeeMap.get("EMP035"), employeeMap.get("EMP037"), employeeMap.get("EMP051")))).build();
            Training t5 = Training.builder().title("Financial Compliance & Tax Planning 2026").description("Mastering corporate tax structures, GST compliance, payroll deductions, and auditing.").trainer("Senior CA Advisory").startDate(LocalDate.of(2026, 5, 1)).endDate(LocalDate.of(2026, 5, 15)).completionStatus("PLANNED").enrolledEmployees(new HashSet<>(Arrays.asList(employeeMap.get("EMP038"), employeeMap.get("EMP039"), employeeMap.get("EMP043")))).build();

            trainingRepository.saveAll(Arrays.asList(t1, t2, t3, t4, t5));
        }

        // 11. Seed Activity / Audit Logs
        List<ActivityLog> auditLogs = Arrays.asList(
                ActivityLog.builder().userEmail("admin@technova.com").action("USER_LOGIN").entityType("AUTH").entityId(52L).oldValue(null).newValue("SUCCESS").ipAddress("192.168.1.10").timestamp(LocalDateTime.now().minusHours(1)).build(),
                ActivityLog.builder().userEmail("admin@technova.com").action("EMPLOYEE_CREATED").entityType("EMPLOYEE").entityId(1L).oldValue(null).newValue("Rajesh Kumar (CEO)").ipAddress("192.168.1.10").timestamp(LocalDateTime.now().minusHours(3)).build(),
                ActivityLog.builder().userEmail("priya.sharma@technova.com").action("LEAVE_APPROVED").entityType("LEAVE").entityId(4L).oldValue("PENDING").newValue("APPROVED").ipAddress("192.168.1.45").timestamp(LocalDateTime.now().minusHours(5)).build(),
                ActivityLog.builder().userEmail("vikram.reddy@technova.com").action("PERFORMANCE_SUBMITTED").entityType("PERFORMANCE").entityId(1L).oldValue(null).newValue("Score 5.0 / 5.0").ipAddress("192.168.1.22").timestamp(LocalDateTime.now().minusHours(8)).build(),
                ActivityLog.builder().userEmail("karthik.iyer@technova.com").action("SALARY_DISBURSED").entityType("PAYROLL").entityId(120L).oldValue("DRAFT").newValue("PROCESSED").ipAddress("192.168.1.18").timestamp(LocalDateTime.now().minusDays(1)).build(),
                ActivityLog.builder().userEmail("admin@technova.com").action("SYSTEM_CONFIG_UPDATE").entityType("SETTINGS").entityId(1L).oldValue("JWT_EXP_12H").newValue("JWT_EXP_24H").ipAddress("192.168.1.10").timestamp(LocalDateTime.now().minusDays(2)).build()
        );
        activityLogRepository.saveAll(auditLogs);

        System.out.println("Database seeding completed for TechNova Solutions! Total Employees Seeded: " + employeeRepository.count());
    }

    private String getSkillsForDept(String dept) {
        if (dept.equals("IT")) {
            return "Java, React, Spring Boot, AWS, Docker, SQL, Git";
        } else if (dept.equals("Sales")) {
            return "CRM, Negotiation, Lead Generation, Salesforce, Communication";
        } else if (dept.equals("HR")) {
            return "Recruitment, Payroll, Compliance, HRMS, Employee Relations";
        } else if (dept.equals("Finance")) {
            return "Tally, Excel, GST, Taxation, Financial Analysis";
        } else if (dept.equals("Marketing")) {
            return "SEO, SEM, Content Marketing, Google Analytics, Social Media";
        } else {
            return "Operations Management, Logistics, Procurement, Vendor Management";
        }
    }

    private static class RawEmp {
        String code;
        String firstName;
        String lastName;
        String email;
        String password;
        String role;
        String dept;
        String designation;
        double ctc;
        String dob;
        String joiningDate;
        String gender;
        String bloodGroup;
        String area;

        RawEmp(String code, String firstName, String lastName, String email, String password, String role,
               String dept, String designation, double ctc, String dob, String joiningDate, String gender, String bloodGroup, String area) {
            this.code = code;
            this.firstName = firstName;
            this.lastName = lastName;
            this.email = email;
            this.password = password;
            this.role = role;
            this.dept = dept;
            this.designation = designation;
            this.ctc = ctc;
            this.dob = dob;
            this.joiningDate = joiningDate;
            this.gender = gender;
            this.bloodGroup = bloodGroup;
            this.area = area;
        }

        String fullName() {
            return firstName + " " + lastName;
        }
    }

    private List<RawEmp> getRawEmployees() {
        List<RawEmp> list = new ArrayList<>();
        // IT (20 employees)
        list.add(new RawEmp("EMP001", "Ravi", "Teja", "ravi.teja@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Senior Developer", 1200000.0, "1990-05-12", "2019-06-01", "Male", "O+", "Kondapur"));
        list.add(new RawEmp("EMP002", "Ananya", "Singh", "ananya.singh@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Full Stack Developer", 850000.0, "1995-09-15", "2021-02-15", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP003", "Mohammed", "Farhan", "farhan.m@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Backend Developer", 750000.0, "1997-03-24", "2022-08-10", "Male", "B+", "Madhapur"));
        list.add(new RawEmp("EMP004", "Keerthi", "Reddy", "keerthi.r@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Frontend Developer", 700000.0, "1998-11-18", "2023-01-16", "Female", "O+", "HITEC City"));
        list.add(new RawEmp("EMP005", "David", "Kumar", "david.k@technova.com", "Emp@123456", "EMPLOYEE", "IT", "DevOps Engineer", 1000000.0, "1992-07-04", "2020-11-01", "Male", "AB+", "Kondapur"));
        list.add(new RawEmp("EMP006", "Lakshmi", "Nair", "lakshmi.n@technova.com", "Emp@123456", "EMPLOYEE", "IT", "QA Engineer", 650000.0, "1996-01-30", "2022-04-01", "Female", "A-", "Gachibowli"));
        list.add(new RawEmp("EMP007", "Suresh", "Babu", "suresh.b@technova.com", "Emp@123456", "EMPLOYEE", "IT", "System Admin", 800000.0, "1988-12-05", "2020-03-15", "Male", "B-", "Madhapur"));
        list.add(new RawEmp("EMP008", "Pooja", "Agarwal", "pooja.a@technova.com", "Emp@123456", "EMPLOYEE", "IT", "UI/UX Designer", 750000.0, "1996-08-22", "2021-09-01", "Female", "O-", "HITEC City"));
        list.add(new RawEmp("EMP009", "Rahul", "Joshi", "rahul.j@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Mobile Developer", 900000.0, "1993-04-10", "2020-07-20", "Male", "A+", "Kondapur"));
        list.add(new RawEmp("EMP010", "Nithya", "Sree", "nithya.s@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Data Engineer", 1100000.0, "1991-10-15", "2021-12-01", "Female", "B+", "Gachibowli"));
        list.add(new RawEmp("EMP011", "Venkatesh", "P", "venkatesh.p@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Cloud Architect", 1500000.0, "1985-02-12", "2018-05-10", "Male", "O+", "Madhapur"));
        list.add(new RawEmp("EMP012", "Sania", "Mirza", "sania.m@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Security Analyst", 950000.0, "1994-06-25", "2022-02-28", "Female", "AB+", "HITEC City"));
        list.add(new RawEmp("EMP013", "Ganesh", "Rao", "ganesh.r@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Database Admin", 1050000.0, "1990-09-18", "2019-10-15", "Male", "A+", "Kondapur"));
        list.add(new RawEmp("EMP014", "Anita", "Desai", "anita.d@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Tech Lead", 1400000.0, "1987-11-04", "2018-11-20", "Female", "B+", "Gachibowli"));
        list.add(new RawEmp("EMP015", "Krishna", "Mohan", "krishna.m@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Software Engineer", 600000.0, "1999-05-20", "2023-06-01", "Male", "O+", "Madhapur"));
        list.add(new RawEmp("EMP016", "Bhavani", "Devi", "bhavani.d@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Software Engineer", 550000.0, "2000-01-14", "2023-07-15", "Female", "A+", "HITEC City"));
        list.add(new RawEmp("EMP017", "Ramesh", "Kumar", "ramesh.k@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Software Engineer", 550000.0, "2000-08-19", "2023-10-10", "Male", "B+", "Kondapur"));
        list.add(new RawEmp("EMP018", "Sunita", "Verma", "sunita.v@technova.com", "Emp@123456", "EMPLOYEE", "IT", "QA Engineer", 600000.0, "1997-12-12", "2022-11-15", "Female", "O-", "Gachibowli"));
        list.add(new RawEmp("EMP019", "Ashok", "Reddy", "ashok.r@technova.com", "Emp@123456", "EMPLOYEE", "IT", "DevOps Engineer", 850000.0, "1995-05-18", "2021-05-18", "Male", "A+", "Madhapur"));
        list.add(new RawEmp("EMP020", "Manisha", "Patel", "manisha.p@technova.com", "Emp@123456", "EMPLOYEE", "IT", "Frontend Developer", 650000.0, "1998-04-01", "2022-07-01", "Female", "B+", "HITEC City"));

        // Sales (12 employees)
        list.add(new RawEmp("EMP021", "Rohit", "Sharma", "rohit.s@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Executive", 600000.0, "1994-04-30", "2022-03-10", "Male", "O+", "Kondapur"));
        list.add(new RawEmp("EMP022", "Neha", "Kapoor", "neha.k@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Executive", 550000.0, "1996-09-22", "2023-02-15", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP023", "Amit", "Trivedi", "amit.t@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "BDM", 900000.0, "1991-11-05", "2021-08-01", "Male", "B+", "Madhapur"));
        list.add(new RawEmp("EMP024", "Priyanka", "Das", "priyanka.d@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Coordinator", 500000.0, "1998-07-15", "2023-05-20", "Female", "AB+", "HITEC City"));
        list.add(new RawEmp("EMP025", "Sandeep", "Reddy", "sandeep.r@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Account Manager", 800000.0, "1990-08-12", "2020-10-15", "Male", "O+", "Kondapur"));
        list.add(new RawEmp("EMP026", "Meera", "Joshi", "meera.j@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Executive", 550000.0, "1997-02-28", "2022-09-01", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP027", "Vijay", "Kumar", "vijay.k@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "BDE", 650000.0, "1995-10-18", "2022-12-01", "Male", "B+", "Madhapur"));
        list.add(new RawEmp("EMP028", "Anjali", "Nair", "anjali.n@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Executive", 500000.0, "1999-01-14", "2023-04-10", "Female", "O+", "HITEC City"));
        list.add(new RawEmp("EMP029", "Rakesh", "Goud", "rakesh.g@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Account Manager", 750000.0, "1992-06-19", "2021-03-15", "Male", "B+", "Kondapur"));
        list.add(new RawEmp("EMP030", "Swathi", "Reddy", "swathi.r@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "Sales Coordinator", 450000.0, "2000-09-05", "2023-11-01", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP031", "Praveen", "Kumar", "praveen.k@technova.com", "Emp@123456", "EMPLOYEE", "Sales", "BDE", 600000.0, "1996-12-10", "2022-05-10", "Male", "O+", "Madhapur"));
        list.add(new RawEmp("EMP032", "Sneha", "Gupta", "sneha.gupta@technova.com", "Manager@123", "MANAGER", "Sales", "Sales Manager", 1200000.0, "1989-03-15", "2020-01-15", "Female", "B+", "HITEC City"));

        // HR (5 employees)
        list.add(new RawEmp("EMP033", "Lavanya", "Rao", "lavanya.r@technova.com", "Emp@123456", "EMPLOYEE", "HR", "HR Executive", 550000.0, "1997-07-20", "2022-07-20", "Female", "A+", "Kondapur"));
        list.add(new RawEmp("EMP034", "Srinivas", "Reddy", "srinivas.r@technova.com", "Emp@123456", "EMPLOYEE", "HR", "HR Recruiter", 500000.0, "1995-01-10", "2023-01-10", "Male", "O+", "Gachibowli"));
        list.add(new RawEmp("EMP035", "Priya", "Sharma", "priya.sharma@technova.com", "Hr@123456", "HR", "HR", "HR Manager", 800000.0, "1991-08-15", "2020-08-15", "Female", "B+", "Madhapur"));
        list.add(new RawEmp("EMP036", "Arun", "Patel", "arun.patel@technova.com", "Hr@123456", "HR", "HR", "HR Recruiter", 500000.0, "1993-11-01", "2022-11-01", "Male", "AB+", "HITEC City"));
        list.add(new RawEmp("EMP037", "Deepa", "Menon", "deepa.menon@technova.com", "Manager@123", "MANAGER", "HR", "HR Specialist", 600000.0, "1992-04-15", "2021-04-15", "Female", "O+", "Kondapur"));

        // Finance (6 employees)
        list.add(new RawEmp("EMP038", "Mahesh", "Babu", "mahesh.b@technova.com", "Emp@123456", "EMPLOYEE", "Finance", "Accountant/Lead", 1200000.0, "1989-03-01", "2019-03-01", "Male", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP039", "Chitra", "Iyer", "chitra.i@technova.com", "Emp@123456", "EMPLOYEE", "Finance", "Accountant", 700000.0, "1994-10-10", "2021-10-10", "Female", "B+", "Madhapur"));
        list.add(new RawEmp("EMP040", "Naveen", "Reddy", "naveen.r@technova.com", "Emp@123456", "EMPLOYEE", "Finance", "Accounts Executive", 550000.0, "1996-06-15", "2022-06-15", "Male", "O+", "HITEC City"));
        list.add(new RawEmp("EMP041", "Swapna", "Goud", "swapna.g@technova.com", "Emp@123456", "EMPLOYEE", "Finance", "Tax Analyst", 800000.0, "1993-08-20", "2020-08-20", "Female", "AB+", "Kondapur"));
        list.add(new RawEmp("EMP042", "Rajeshwari", "P", "rajeshwari.p@technova.com", "Emp@123456", "EMPLOYEE", "Finance", "Accounts Payable", 500000.0, "1998-03-01", "2023-03-01", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP043", "Karthik", "Iyer", "karthik.iyer@technova.com", "Manager@123", "MANAGER", "Finance", "Finance Manager", 1400000.0, "1987-07-15", "2019-07-15", "Male", "O+", "Madhapur"));

        // Marketing (4 employees)
        list.add(new RawEmp("EMP044", "Shalini", "Gupta", "shalini.g@technova.com", "Emp@123456", "EMPLOYEE", "Marketing", "Marketing Manager", 1000000.0, "1988-09-01", "2020-09-01", "Female", "B+", "HITEC City"));
        list.add(new RawEmp("EMP045", "Aditya", "Rao", "aditya.r@technova.com", "Emp@123456", "EMPLOYEE", "Marketing", "Digital Marketing", 650000.0, "1994-01-15", "2022-01-15", "Male", "O+", "Kondapur"));
        list.add(new RawEmp("EMP046", "Mounika", "Reddy", "mounika.r@technova.com", "Emp@123456", "EMPLOYEE", "Marketing", "Content Writer", 500000.0, "1999-05-10", "2023-05-10", "Female", "A+", "Gachibowli"));
        list.add(new RawEmp("EMP047", "Tarun", "Sharma", "tarun.s@technova.com", "Emp@123456", "EMPLOYEE", "Marketing", "SEO Specialist", 600000.0, "1996-08-01", "2022-08-01", "Male", "B+", "Madhapur"));

        // Operations (3 employees)
        list.add(new RawEmp("EMP048", "Prakash", "Rao", "prakash.r@technova.com", "Emp@123456", "EMPLOYEE", "Operations", "Operations Manager", 1000000.0, "1988-06-01", "2020-06-01", "Male", "O+", "HITEC City"));
        list.add(new RawEmp("EMP049", "Geetha", "Krishnan", "geetha.k@technova.com", "Emp@123456", "EMPLOYEE", "Operations", "Office Admin", 450000.0, "1999-02-10", "2023-02-10", "Female", "A+", "Kondapur"));
        list.add(new RawEmp("EMP050", "Surya", "Teja", "surya.t@technova.com", "Emp@123456", "EMPLOYEE", "Operations", "Facility Manager", 600000.0, "1994-10-15", "2022-10-15", "Male", "B+", "Gachibowli"));

        // IT Manager & Admin Rajesh Kumar
        list.add(new RawEmp("EMP051", "Vikram", "Reddy", "vikram.reddy@technova.com", "Manager@123", "MANAGER", "IT", "IT Manager", 1600000.0, "1986-01-15", "2019-01-15", "Male", "O+", "Madhapur"));
        list.add(new RawEmp("EMP052", "Rajesh", "Kumar", "admin@technova.com", "Admin@123", "ADMIN", "IT", "Chief Executive Officer", 2500000.0, "1980-01-01", "2018-01-01", "Male", "AB+", "HITEC City"));

        return list;
    }
}
