package com.vijay.employeemanagement.repository;

import com.vijay.employeemanagement.model.Salary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SalaryRepository extends JpaRepository<Salary, Long> {
    List<Salary> findByEmployeeId(Long employeeId);

    @Query("SELECT s FROM Salary s WHERE s.employee.id = :employeeId AND s.effectiveFrom <= :date AND " +
           "(s.effectiveTo IS NULL OR s.effectiveTo >= :date) ORDER BY s.effectiveFrom DESC")
    Optional<Salary> findActiveSalaryAtDate(@Param("employeeId") Long employeeId, @Param("date") LocalDate date);
}
