package com.vijay.employeemanagement.repository;

import com.vijay.employeemanagement.model.Training;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TrainingRepository extends JpaRepository<Training, Long> {
    
    @Query("SELECT t FROM Training t JOIN t.enrolledEmployees e WHERE e.id = :employeeId")
    List<Training> findEnrolledTrainings(@Param("employeeId") Long employeeId);
}
