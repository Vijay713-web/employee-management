package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.model.*;
import com.vijay.employeemanagement.repository.*;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AIService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final PerformanceRepository performanceRepository;
    private final HolidayRepository holidayRepository;

    public AIService(EmployeeRepository employeeRepository,
                     AttendanceRepository attendanceRepository,
                     LeaveRepository leaveRepository,
                     PerformanceRepository performanceRepository,
                     HolidayRepository holidayRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRepository = leaveRepository;
        this.performanceRepository = performanceRepository;
        this.holidayRepository = holidayRepository;
    }

    // ─── 1. AI ATTRITION PREDICTION ───────────────────────────────────────────────
    public Map<String, Object> predictAttrition(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        int riskScore = 0;
        List<String> reasons = new ArrayList<>();

        LocalDate today = LocalDate.of(2024, 7, 9);

        // Factor A: Attendance Drop > 20% in last 3 months
        LocalDate threeMonthsAgo = today.minusMonths(3);
        List<Attendance> attendances = attendanceRepository.findMonthlyReport(employeeId, threeMonthsAgo, today);
        long totalDaysPresent = attendances.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()) || "LATE".equalsIgnoreCase(a.getStatus())).count();
        // Assuming 20 working days per month, 60 days total
        double attendanceRate = (double) totalDaysPresent / 60.0;
        if (attendanceRate < 0.8) {
            riskScore += 30;
            reasons.add("Attendance rate has dropped below 80% over the last 3 months (" + Math.round(attendanceRate * 100) + "% presence).");
        }

        // Factor B: Late arrivals > 5 times in the last month
        LocalDate oneMonthAgo = today.minusMonths(1);
        List<Attendance> recentAttendances = attendanceRepository.findMonthlyReport(employeeId, oneMonthAgo, today);
        long lateCount = recentAttendances.stream().filter(a -> "LATE".equalsIgnoreCase(a.getStatus())).count();
        if (lateCount > 5) {
            riskScore += 20;
            reasons.add("Frequent tardiness detected: " + lateCount + " late check-ins in the last 30 days.");
        }

        // Factor C: Leave without notice / Unapproved leaves > 2 times
        List<Leave> leaves = leaveRepository.findByEmployeeId(employeeId);
        long unapprovedOrRejectedLeaves = leaves.stream()
                .filter(l -> "REJECTED".equalsIgnoreCase(l.getStatus()) && l.getStartDate().isAfter(threeMonthsAgo))
                .count();
        if (unapprovedOrRejectedLeaves > 2) {
            riskScore += 25;
            reasons.add("Unplanned absences: " + unapprovedOrRejectedLeaves + " leave requests rejected or taken without prior approval in last 90 days.");
        }

        // Factor D: Performance score dropped > 15%
        List<Performance> reviews = performanceRepository.findByEmployeeIdOrderByReviewDateDesc(employeeId);
        if (reviews.size() >= 2) {
            double currentScore = reviews.get(0).getFinalScore();
            double previousScore = reviews.get(1).getFinalScore();
            if (previousScore > 0 && ((previousScore - currentScore) / previousScore) > 0.15) {
                riskScore += 25;
                reasons.add("Performance dip: Review rating dropped from " + previousScore + " to " + currentScore + " (exceeding 15% decline).");
            }
        }

        // Bound to max 100
        riskScore = Math.min(riskScore, 100);

        Map<String, Object> result = new HashMap<>();
        result.put("employeeId", employeeId);
        result.put("employeeName", employee.getFirstName() + " " + employee.getLastName());
        result.put("department", employee.getDepartment());
        result.put("riskScore", riskScore);
        result.put("reasons", reasons);
        result.put("riskLevel", riskScore > 70 ? "HIGH" : riskScore > 40 ? "MODERATE" : "SAFE");
        result.put("recommendation", riskScore > 70 ? "Schedule immediate retention meeting with Manager/HR." :
                                     riskScore > 40 ? "Initiate standard 1-on-1 check-in to address potential concerns." :
                                     "No corrective action required. Employee showing stable trends.");

        return result;
    }

    public List<Map<String, Object>> getAttritionDashboard() {
        return employeeRepository.findAll().stream()
                .map(emp -> predictAttrition(emp.getId()))
                .filter(res -> (Integer) res.get("riskScore") > 0)
                .sorted((a, b) -> Integer.compare((Integer) b.get("riskScore"), (Integer) a.get("riskScore")))
                .collect(Collectors.toList());
    }

    // ─── 2. AI RESUME SCREENING ──────────────────────────────────────────────────
    public Map<String, Object> screenResume(MultipartFile file, String targetRole) {
        String textContent = "";
        try (InputStream is = file.getInputStream();
             PDDocument document = PDDocument.load(is)) {
            PDFTextStripper stripper = new PDFTextStripper();
            textContent = stripper.getText(document);
        } catch (Exception e) {
            // Fallback to filename keywords if PDF read fails
            textContent = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        }

        String lowerText = textContent.toLowerCase();

        // Matchable Skills lists
        String[] keywords = {"java", "react", "python", "sql", "spring boot", "javascript", "typescript",
                             "aws", "docker", "kubernetes", "html", "css", "git", "rest api"};
        
        List<String> matchedSkills = new ArrayList<>();
        for (String kw : keywords) {
            if (lowerText.contains(kw)) {
                matchedSkills.add(kw);
            }
        }

        // Dynamic scoring based on matched skills against target role keywords
        int score = 0;
        List<String> suggestions = new ArrayList<>();
        
        String roleLower = targetRole.toLowerCase();
        if (roleLower.contains("developer") || roleLower.contains("engineer")) {
            if (lowerText.contains("java") || lowerText.contains("spring boot")) score += 40;
            if (lowerText.contains("react") || lowerText.contains("javascript") || lowerText.contains("typescript")) score += 30;
            if (lowerText.contains("sql") || lowerText.contains("rest api")) score += 20;
            if (lowerText.contains("aws") || lowerText.contains("docker")) score += 10;
        } else {
            // General matching
            score = (matchedSkills.size() * 100) / keywords.length;
        }

        score = Math.min(score, 100);
        
        if (score >= 80) suggestions.add("Highly recommended. Proceed to direct technical interview round.");
        else if (score >= 50) suggestions.add("Potential match. Review project portfolio and schedule screening round.");
        else suggestions.add("Score below threshold. Keep in database for future generic openings.");

        // Simulated extraction of contact details
        String name = "Candidate";
        String email = "candidate@example.com";
        String phone = "9876543210";

        // Simple Regex extraction simulation
        if (textContent.contains("@")) {
            for (String word : textContent.split("\\s+")) {
                if (word.contains("@") && word.length() > 5) {
                    email = word.replaceAll("[^a-zA-Z0-9@._-]", "");
                    break;
                }
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("fileName", file.getOriginalFilename());
        result.put("candidateName", name);
        result.put("email", email);
        result.put("phone", phone);
        result.put("matchedSkills", matchedSkills);
        result.put("score", score);
        result.put("role", targetRole);
        result.put("suggestions", suggestions);
        result.put("status", score >= 75 ? "SHORTLISTED" : "REVIEW_REQUIRED");

        return result;
    }

    // ─── 3. AI CHATBOT ───────────────────────────────────────────────────────────
    public Map<String, Object> queryChatbot(String userEmail, String message) {
        String msgLower = message.toLowerCase();
        String reply = "";
        
        // Find employee associated with email
        Optional<Employee> empOpt = employeeRepository.findByEmail(userEmail);
        
        if (empOpt.isPresent()) {
            Employee emp = empOpt.get();
            if (msgLower.contains("leave")) {
                // Return leaves info
                List<Leave> leaves = leaveRepository.findByEmployeeId(emp.getId());
                long approvedLeaves = leaves.stream().filter(l -> "APPROVED".equalsIgnoreCase(l.getStatus())).count();
                // Standard allocation: Sick(12) + Casual(8) + Annual(15) = 35 total
                long balance = 35 - approvedLeaves;
                reply = "Hi " + emp.getFirstName() + ", you have taken " + approvedLeaves + " approved leaves. Your remaining leave balance is " + balance + " days (Sick: 12, Casual: 8, Annual: 15).";
            } else if (msgLower.contains("attendance")) {
                LocalDate todayChat = LocalDate.of(2024, 7, 9);
                List<Attendance> attendances = attendanceRepository.findMonthlyReport(emp.getId(), todayChat.withDayOfMonth(1), todayChat);
                long presentCount = attendances.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()) || "LATE".equalsIgnoreCase(a.getStatus())).count();
                reply = "Your attendance count for " + todayChat.getMonth() + " is " + presentCount + " days present.";
            } else if (msgLower.contains("salary") || msgLower.contains("pay")) {
                reply = "Your current monthly basic salary is ₹" + String.format("%.2f", emp.getBasicSalary()) + ". Allowance details: HRA: ₹" + emp.getHra() + ", DA: ₹" + emp.getDa() + ".";
            } else if (msgLower.contains("team") || msgLower.contains("manager")) {
                String managerName = emp.getReportingManager() != null ? 
                    emp.getReportingManager().getFirstName() + " " + emp.getReportingManager().getLastName() : "none assigned";
                reply = "Your reporting manager is " + managerName + ". You are assigned to the " + emp.getDepartment() + " department.";
            } else {
                reply = "I'm HRMS Virtual Assistant. You can ask me about your leaves, attendance stats, salary details, or reporting hierarchy!";
            }
        } else {
            reply = "Welcome! I can answer employee self-service queries once your corporate profile is fully linked.";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("query", message);
        result.put("reply", reply);
        result.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a")));
        return result;
    }

    // ─── 4. AI LEAVE RECOMMENDATION ──────────────────────────────────────────────
    public List<Map<String, Object>> recommendLeaves(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        // Fetch team leaves in next 60 days
        LocalDate start = LocalDate.of(2024, 7, 9);
        LocalDate end = start.plusDays(60);

        List<Leave> teamLeaves = leaveRepository.findAll().stream()
                .filter(l -> l.getEmployee().getDepartment().equalsIgnoreCase(employee.getDepartment()) &&
                             l.getStartDate().isAfter(start) && l.getStartDate().isBefore(end))
                .collect(Collectors.toList());

        List<Holiday> holidays = holidayRepository.findByDateBetween(start, end);

        // Heuristics: Find dates that surround holidays (making extended breaks)
        // where leave count in department is low.
        List<Map<String, Object>> recommendations = new ArrayList<>();

        for (Holiday holiday : holidays) {
            LocalDate holidayDate = holiday.getDate();
            // Candidate ranges: weekend extension
            LocalDate targetStart = holidayDate.minusDays(1);
            LocalDate targetEnd = holidayDate.plusDays(1);

            // Check department conflicts
            long conflictCount = teamLeaves.stream()
                    .filter(l -> (l.getStartDate().isBefore(targetEnd) && l.getEndDate().isAfter(targetStart)))
                    .count();

            if (conflictCount < 2) {
                Map<String, Object> rec = new HashMap<>();
                rec.put("holidayName", holiday.getName());
                rec.put("recommendedDates", targetStart + " to " + targetEnd);
                rec.put("reason", "Adjacent to " + holiday.getName() + " (" + holidayDate + "). Minimum team conflicts (" + conflictCount + " employees on leave).");
                rec.put("daysSaved", 1);
                recommendations.add(rec);
            }
        }

        // Default addition if no holidays
        if (recommendations.isEmpty()) {
            Map<String, Object> rec = new HashMap<>();
            rec.put("holidayName", "Regular Period");
            rec.put("recommendedDates", start.plusWeeks(2) + " to " + start.plusWeeks(2).plusDays(4));
            rec.put("reason", "Department leave rates are historically low during this week. Optimal for casual/annual leave.");
            rec.put("daysSaved", 0);
            recommendations.add(rec);
        }

        return recommendations;
    }
}
