package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.HolidayDTO;
import com.vijay.employeemanagement.model.Holiday;
import com.vijay.employeemanagement.repository.HolidayRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/holidays")
public class HolidayController {

    private final HolidayRepository holidayRepository;

    public HolidayController(HolidayRepository holidayRepository) {
        this.holidayRepository = holidayRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HolidayDTO>>> getAllHolidays() {
        List<HolidayDTO> holidays = holidayRepository.findAll()
                .stream()
                .sorted((a, b) -> a.getDate().compareTo(b.getDate()))
                .map(h -> new HolidayDTO(h.getId(), h.getName(), h.getDate(), h.getType(), h.getDescription()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Holidays fetched successfully", holidays));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<HolidayDTO>> createHoliday(@RequestBody HolidayDTO dto) {
        Holiday holiday = Holiday.builder()
                .name(dto.name())
                .date(dto.date())
                .type(dto.type() != null ? dto.type() : "NATIONAL")
                .description(dto.description())
                .build();
        Holiday saved = holidayRepository.save(holiday);
        return ResponseEntity.ok(ApiResponse.success("Holiday created successfully",
                new HolidayDTO(saved.getId(), saved.getName(), saved.getDate(), saved.getType(), saved.getDescription())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteHoliday(@PathVariable Long id) {
        holidayRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Holiday deleted", null));
    }
}
