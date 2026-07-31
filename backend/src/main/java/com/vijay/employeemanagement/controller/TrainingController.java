package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.TrainingDTO;
import com.vijay.employeemanagement.service.TrainingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/trainings")
public class TrainingController {

    private final TrainingService trainingService;

    public TrainingController(TrainingService trainingService) {
        this.trainingService = trainingService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TrainingDTO>>> getAllTrainings() {
        return ResponseEntity.ok(ApiResponse.success("Trainings fetched successfully", trainingService.getAllTrainings()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TrainingDTO>> createTraining(@RequestBody TrainingDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Training created successfully", trainingService.createTraining(dto)));
    }

    @PutMapping("/{trainingId}/enroll/{employeeId}")
    public ResponseEntity<ApiResponse<TrainingDTO>> enrollEmployee(@PathVariable Long trainingId, @PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Employee enrolled in training", trainingService.enrollEmployee(trainingId, employeeId)));
    }
}
