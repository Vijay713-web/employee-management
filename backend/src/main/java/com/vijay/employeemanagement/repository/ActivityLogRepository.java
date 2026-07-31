package com.vijay.employeemanagement.repository;

import com.vijay.employeemanagement.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByUserEmailOrderByTimestampDesc(String userEmail);
    List<ActivityLog> findAllByOrderByTimestampDesc();
}
