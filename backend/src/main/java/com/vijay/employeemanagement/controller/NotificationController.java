package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.NotificationDTO;
import com.vijay.employeemanagement.service.NotificationService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping(value = "/stream/{userId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications(@PathVariable Long userId) {
        return notificationService.subscribe(userId);
    }

    @GetMapping("/unread/{userId}")
    public ResponseEntity<ApiResponse<List<NotificationDTO>>> getUnread(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Unread notifications fetched", notificationService.getUnreadNotifications(userId)));
    }

    @GetMapping("/all/{userId}")
    public ResponseEntity<ApiResponse<List<NotificationDTO>>> getAll(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("All notifications fetched", notificationService.getAllNotifications(userId)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.success("Notification marked as read", null));
    }
}
