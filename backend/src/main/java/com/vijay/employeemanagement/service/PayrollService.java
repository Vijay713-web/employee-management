package com.vijay.employeemanagement.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.vijay.employeemanagement.dto.SalaryDTO;
import com.vijay.employeemanagement.model.*;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.SalaryRepository;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PayrollService {

    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;
    private final AuthService authService;

    public PayrollService(SalaryRepository salaryRepository,
                          EmployeeRepository employeeRepository,
                          AuthService authService) {
        this.salaryRepository = salaryRepository;
        this.employeeRepository = employeeRepository;
        this.authService = authService;
    }

    public SalaryDTO getEmployeeSalary(Long employeeId) {
        Salary salary = salaryRepository.findActiveSalaryAtDate(employeeId, LocalDate.now())
                .orElseGet(() -> createDefaultSalaryEntity(employeeId));
        return mapToDTO(salary);
    }

    public List<SalaryDTO> getAllSalaries() {
        return salaryRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public SalaryDTO updateSalary(SalaryDTO dto, String approverEmail) {
        Employee employee = employeeRepository.findById(dto.employeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        User updater = authService.getCurrentUser(approverEmail);

        // Terminate active rate
        salaryRepository.findActiveSalaryAtDate(dto.employeeId(), LocalDate.now())
                .ifPresent(active -> {
                    active.setEffectiveTo(LocalDate.now().minusDays(1));
                    salaryRepository.save(active);
                });

        // Basic details calculation
        double basic = dto.basicSalary() != null ? dto.basicSalary() : 0.0;
        double hra = dto.hra() != null ? dto.hra() : basic * 0.40; // Default HRA 40%
        double da = dto.da() != null ? dto.da() : basic * 0.10; // Default DA 10%
        double medical = dto.medicalAllowance() != null ? dto.medicalAllowance() : 1250.0;
        double special = dto.specialAllowance() != null ? dto.specialAllowance() : 0.0;
        double bonus = dto.bonus() != null ? dto.bonus() : 0.0;

        // Deductions calculation
        double pf = dto.pf() != null ? dto.pf() : basic * 0.12; // 12% PF
        double tax = dto.professionalTax() != null ? dto.professionalTax() : 200.0; // Professional tax
        double tds = dto.tds() != null ? dto.tds() : (basic + hra + da) * 0.10; // 10% estimated TDS
        double other = dto.otherDeductions() != null ? dto.otherDeductions() : 0.0;

        double netPay = (basic + hra + da + medical + special + bonus) - (pf + tax + tds + other);

        Salary salary = Salary.builder()
                .employee(employee)
                .basicSalary(basic)
                .hra(hra)
                .da(da)
                .medicalAllowance(medical)
                .specialAllowance(special)
                .bonus(bonus)
                .pf(pf)
                .professionalTax(tax)
                .tds(tds)
                .otherDeductions(other)
                .netPay(netPay)
                .effectiveFrom(LocalDate.now())
                .salaryStructure(dto.salaryStructure() != null ? dto.salaryStructure() : "STANDARD")
                .updatedBy(updater)
                .remarks(dto.remarks())
                .build();

        // Also sync Employee entity salary field
        employee.setBasicSalary(basic);
        employee.setHra(hra);
        employee.setDa(da);
        employee.setMedicalAllowance(medical);
        employee.setSpecialAllowance(special);
        employeeRepository.save(employee);

        return mapToDTO(salaryRepository.save(salary));
    }

    public void bulkIncrement(double percentage, String department, String approverEmail) {
        List<Employee> employees = employeeRepository.findAll().stream()
                .filter(e -> department == null || department.equalsIgnoreCase(e.getDepartment()))
                .collect(Collectors.toList());

        for (Employee emp : employees) {
            SalaryDTO current = getEmployeeSalary(emp.getId());
            double newBasic = current.basicSalary() * (1 + (percentage / 100.0));
            SalaryDTO next = new SalaryDTO(
                    null, emp.getId(), null, null, null, newBasic,
                    null, null, null, null, 0.0, null, null, null, 0.0,
                    null, LocalDate.now(), null, "STANDARD_INCREMENT", null, null,
                    "Bulk increment of " + percentage + "% applied to department: " + department
            );
            updateSalary(next, approverEmail);
        }
    }

    public String generateBankTransferFile() {
        StringBuilder sb = new StringBuilder();
        sb.append("ACCOUNT_NUMBER,BENEFICIARY_NAME,IFSC_CODE,AMOUNT,REMARKS\n");
        List<Employee> employees = employeeRepository.findAll();
        for (Employee emp : employees) {
            SalaryDTO sal = getEmployeeSalary(emp.getId());
            sb.append(emp.getAccountNumber() != null ? emp.getAccountNumber() : "N/A").append(",")
              .append(emp.getFirstName()).append(" ").append(emp.getLastName()).append(",")
              .append(emp.getIfscCode() != null ? emp.getIfscCode() : "N/A").append(",")
              .append(sal.netPay()).append(",")
              .append("Salary Credit ").append(LocalDate.now().getMonth().toString()).append("\n");
        }
        return sb.toString();
    }

    public byte[] generatePayslipPdf(Long employeeId, int month, int year) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        SalaryDTO salary = getEmployeeSalary(employeeId);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        
        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            // Font styling
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Font.UNDEFINED, new java.awt.Color(108, 92, 231));
            Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Font.UNDEFINED, new java.awt.Color(160, 160, 176));
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
            Font regularFont = FontFactory.getFont(FontFactory.HELVETICA, 10);

            // Document Header
            Paragraph title = new Paragraph("HRMS — ENTERPRISE PAYSLIP", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            
            Paragraph period = new Paragraph("Salary Slip for Period: " + month + "/" + year, subTitleFont);
            period.setAlignment(Element.ALIGN_CENTER);
            period.setSpacingAfter(20);
            document.add(period);

            // Employee details block
            PdfPTable empTable = new PdfPTable(2);
            empTable.setWidthPercentage(100);
            empTable.setSpacingAfter(15);
            
            empTable.addCell(new PdfPCell(new Phrase("Employee Name: " + employee.getFirstName() + " " + employee.getLastName(), regularFont)));
            empTable.addCell(new PdfPCell(new Phrase("Employee Code: " + employee.getEmployeeCode(), regularFont)));
            empTable.addCell(new PdfPCell(new Phrase("Department: " + employee.getDepartment(), regularFont)));
            empTable.addCell(new PdfPCell(new Phrase("Designation: " + employee.getDesignation(), regularFont)));
            empTable.addCell(new PdfPCell(new Phrase("Bank Name: " + (employee.getBankName() != null ? employee.getBankName() : "N/A"), regularFont)));
            empTable.addCell(new PdfPCell(new Phrase("A/C Number: " + (employee.getAccountNumber() != null ? employee.getAccountNumber() : "N/A"), regularFont)));

            document.add(empTable);

            // Salary Breakdown Table
            PdfPTable breakdownTable = new PdfPTable(4);
            breakdownTable.setWidthPercentage(100);
            breakdownTable.setSpacingAfter(20);

            // Table headers
            breakdownTable.addCell(new PdfPCell(new Phrase("Earnings", boldFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Amount", boldFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Deductions", boldFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Amount", boldFont)));

            // Basic & PF
            breakdownTable.addCell(new PdfPCell(new Phrase("Basic Salary", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.basicSalary(), regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Provident Fund (PF)", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.pf(), regularFont)));

            // HRA & Professional Tax
            breakdownTable.addCell(new PdfPCell(new Phrase("HRA", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.hra(), regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Professional Tax", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.professionalTax(), regularFont)));

            // DA & TDS
            breakdownTable.addCell(new PdfPCell(new Phrase("DA", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.da(), regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("TDS", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.tds(), regularFont)));

            // Allowances & Other Deductions
            breakdownTable.addCell(new PdfPCell(new Phrase("Medical Allowance", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.medicalAllowance(), regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("Other Deductions", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.otherDeductions(), regularFont)));

            // Special & Blank
            breakdownTable.addCell(new PdfPCell(new Phrase("Special Allowance", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹" + salary.specialAllowance(), regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("-", regularFont)));
            breakdownTable.addCell(new PdfPCell(new Phrase("₹0.00", regularFont)));

            document.add(breakdownTable);

            // Net Pay Summary
            Paragraph summaryTitle = new Paragraph("NET PAYABLE AMOUNT", boldFont);
            summaryTitle.setAlignment(Element.ALIGN_RIGHT);
            document.add(summaryTitle);

            Paragraph netAmt = new Paragraph("₹" + String.format("%.2f", salary.netPay()), titleFont);
            netAmt.setAlignment(Element.ALIGN_RIGHT);
            document.add(netAmt);

            // Footer note
            Paragraph footerNote = new Paragraph("\nThis payslip is an electronically generated document and does not require a physical signature.", regularFont);
            footerNote.setAlignment(Element.ALIGN_CENTER);
            document.add(footerNote);

            document.close();
        } catch (DocumentException e) {
            throw new RuntimeException("Failed to generate PDF document", e);
        }

        return baos.toByteArray();
    }

    private Salary createDefaultSalaryEntity(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        double basic = employee.getBasicSalary() != null ? employee.getBasicSalary() : 25000.0;
        double hra = basic * 0.40;
        double da = basic * 0.10;
        double medical = 1250.0;
        double special = 0.0;
        double pf = basic * 0.12;
        double tax = 200.0;
        double tds = (basic + hra + da) * 0.10;
        double net = (basic + hra + da + medical + special) - (pf + tax + tds);

        Salary salary = Salary.builder()
                .employee(employee)
                .basicSalary(basic)
                .hra(hra)
                .da(da)
                .medicalAllowance(medical)
                .specialAllowance(special)
                .bonus(0.0)
                .pf(pf)
                .professionalTax(tax)
                .tds(tds)
                .otherDeductions(0.0)
                .netPay(net)
                .effectiveFrom(LocalDate.now().withDayOfMonth(1))
                .salaryStructure("STANDARD_DEFAULT")
                .remarks("Auto-created standard salary profile.")
                .build();

        return salaryRepository.save(salary);
    }

    private SalaryDTO mapToDTO(Salary entity) {
        return new SalaryDTO(
                entity.getId(),
                entity.getEmployee().getId(),
                entity.getEmployee().getFirstName() + " " + entity.getEmployee().getLastName(),
                entity.getEmployee().getDesignation(),
                entity.getEmployee().getDepartment(),
                entity.getBasicSalary(),
                entity.getHra(),
                entity.getDa(),
                entity.getMedicalAllowance(),
                entity.getSpecialAllowance(),
                entity.getBonus(),
                entity.getPf(),
                entity.getProfessionalTax(),
                entity.getTds(),
                entity.getOtherDeductions(),
                entity.getNetPay(),
                entity.getEffectiveFrom(),
                entity.getEffectiveTo(),
                entity.getSalaryStructure(),
                entity.getUpdatedBy() != null ? entity.getUpdatedBy().getId() : null,
                entity.getUpdatedBy() != null ? entity.getUpdatedBy().getFullName() : "SYSTEM",
                entity.getRemarks()
        );
    }
}
