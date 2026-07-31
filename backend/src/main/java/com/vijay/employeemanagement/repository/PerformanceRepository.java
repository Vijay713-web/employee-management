package com.vijay.employeemanagement.repository;

import com.vijay.employeemanagement.model.Performance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PerformanceRepository extends JpaRepository<Performance, Long> {
    List<Performance> findByEmployeeId(Long employeeId);
    List<Performance> findByEmployeeIdOrderByReviewDateDesc(Long employeeId);
}
