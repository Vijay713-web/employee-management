package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.TrainingDTO;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.model.Training;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import com.vijay.employeemanagement.repository.TrainingRepository;
import org.springframework.stereotype.Service;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TrainingService {

    private final TrainingRepository trainingRepository;
    private final EmployeeRepository employeeRepository;

    public TrainingService(TrainingRepository trainingRepository, EmployeeRepository employeeRepository) {
        this.trainingRepository = trainingRepository;
        this.employeeRepository = employeeRepository;
    }

    public List<TrainingDTO> getAllTrainings() {
        return trainingRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public TrainingDTO createTraining(TrainingDTO dto) {
        Training training = Training.builder()
                .title(dto.title())
                .description(dto.description())
                .trainer(dto.trainer())
                .startDate(dto.startDate())
                .endDate(dto.endDate())
                .completionStatus("PLANNED")
                .enrolledEmployees(new HashSet<>())
                .build();
        return mapToDTO(trainingRepository.save(training));
    }

    public TrainingDTO enrollEmployee(Long trainingId, Long employeeId) {
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new RuntimeException("Training program not found"));
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        training.getEnrolledEmployees().add(employee);
        return mapToDTO(trainingRepository.save(training));
    }

    private TrainingDTO mapToDTO(Training entity) {
        Set<Long> enrolledIds = entity.getEnrolledEmployees() != null ?
                entity.getEnrolledEmployees().stream().map(Employee::getId).collect(Collectors.toSet()) :
                new HashSet<>();
        return new TrainingDTO(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getTrainer(),
                entity.getStartDate(),
                entity.getEndDate(),
                enrolledIds,
                enrolledIds.size(),
                entity.getCompletionStatus()
        );
    }
}
