package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.service.AIService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @GetMapping("/attrition/{employeeId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAttritionPrediction(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Attrition prediction processed", aiService.predictAttrition(employeeId)));
    }

    @GetMapping("/attrition/dashboard")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAttritionDashboard() {
        return ResponseEntity.ok(ApiResponse.success("Attrition dashboard metrics fetched", aiService.getAttritionDashboard()));
    }

    @PostMapping("/screen-resume")
    public ResponseEntity<ApiResponse<Map<String, Object>>> screenResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("targetRole") String targetRole) {
        return ResponseEntity.ok(ApiResponse.success("Resume screening completed", aiService.screenResume(file, targetRole)));
    }

    @PostMapping("/chatbot")
    public ResponseEntity<ApiResponse<Map<String, Object>>> queryChatbot(
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String message = body.get("message");
        return ResponseEntity.ok(ApiResponse.success("Chatbot response received", aiService.queryChatbot(authentication.getName(), message)));
    }

    @GetMapping("/leave-recommendations/{employeeId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getLeaveRecommendations(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Leave recommendations computed", aiService.recommendLeaves(employeeId)));
    }
}
