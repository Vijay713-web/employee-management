package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.ShiftDTO;
import com.vijay.employeemanagement.model.Shift;
import com.vijay.employeemanagement.repository.ShiftRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShiftService {

    private final ShiftRepository shiftRepository;

    public ShiftService(ShiftRepository shiftRepository) {
        this.shiftRepository = shiftRepository;
    }

    public List<ShiftDTO> getAllShifts() {
        return shiftRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public ShiftDTO createShift(ShiftDTO dto) {
        Shift shift = Shift.builder()
                .name(dto.name())
                .startTime(dto.startTime())
                .endTime(dto.endTime())
                .description(dto.description())
                .build();
        return mapToDTO(shiftRepository.save(shift));
    }

    private ShiftDTO mapToDTO(Shift entity) {
        return new ShiftDTO(
                entity.getId(),
                entity.getName(),
                entity.getStartTime(),
                entity.getEndTime(),
                entity.getDescription()
        );
    }
}
