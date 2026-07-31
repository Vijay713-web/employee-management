package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.PromotionDTO;
import com.vijay.employeemanagement.service.PromotionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/promotions")
public class PromotionController {

    private final PromotionService promotionService;

    public PromotionController(PromotionService promotionService) {
        this.promotionService = promotionService;
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<List<PromotionDTO>>> getEmployeePromotions(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Employee promotions fetched", promotionService.getEmployeePromotions(employeeId)));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<PromotionDTO>>> getAllPromotions() {
        return ResponseEntity.ok(ApiResponse.success("All promotions fetched", promotionService.getAllPromotions()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PromotionDTO>> createPromotion(@RequestBody PromotionDTO dto, Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Promotion applied successfully", promotionService.createPromotion(dto, authentication.getName())));
    }
}
