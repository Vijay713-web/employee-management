package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.JwtResponse;
import com.vijay.employeemanagement.dto.LoginRequest;
import com.vijay.employeemanagement.dto.SignupRequest;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.service.AuthService;
import com.vijay.employeemanagement.repository.UserRepository;
import com.vijay.employeemanagement.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(AuthService authService,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<Void>> signup(@Valid @RequestBody SignupRequest request) {
        return ResponseEntity.ok(authService.signup(request));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<JwtResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<User>> getCurrentUser(Authentication authentication) {
        User user = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User fetched successfully", user));
    }

    // ─── Forgot Password / Reset Flow ───────────────────────────────────────────
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No user found with email: " + email));

        // Generate reset token (use JWT with 15min expiry)
        String resetToken = jwtUtil.generateToken(email);

        // Printing in console for development environment
        String resetLink = "http://localhost:5173/reset-password?token=" + resetToken;
        System.out.println("=================================================");
        System.out.println("PASSWORD RESET REQUEST FOR: " + email);
        System.out.println("RESET LINK: " + resetLink);
        System.out.println("=================================================");

        return ResponseEntity.ok(ApiResponse.success("Password reset link printed to console.", null));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String newPassword = body.get("password");

        if (!jwtUtil.validateToken(token)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired reset token."));
        }

        String email = jwtUtil.getEmailFromToken(token);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Password updated successfully.", null));
    }
}
