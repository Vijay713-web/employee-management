package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.AuthResponse;
import com.vijay.employeemanagement.dto.LoginRequest;
import com.vijay.employeemanagement.dto.RegisterRequest;
import com.vijay.employeemanagement.model.User;
import com.vijay.employeemanagement.repository.UserRepository;
import com.vijay.employeemanagement.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.encoder  = encoder;
        this.jwtUtil  = jwtUtil;
    }

    // ── LOGIN ────────────────────────────────────────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        Optional<User> userOpt = userRepo.findByEmailIgnoreCase(req.getEmail());
        if (userOpt.isEmpty() || !encoder.matches(req.getPassword(), userOpt.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }
        User user = userOpt.get();
        // Normalise role to uppercase on the way out
        String role = user.getRole() != null ? user.getRole().toUpperCase() : "EMPLOYEE";
        String token = jwtUtil.generateToken(user.getEmail(), role, user.getName(), user.getId());
        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getName(),
                                                   user.getEmail(), role, user.getJoinDate()));
    }

    // ── REGISTER ─────────────────────────────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.getName() == null || req.getName().isBlank() ||
            req.getEmail() == null || req.getEmail().isBlank() ||
            req.getPassword() == null || req.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, email, and password are required"));
        }
        if (userRepo.existsByEmailIgnoreCase(req.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Email already registered"));
        }
        // New users always get EMPLOYEE role
        User user = new User(req.getName(), req.getEmail().toLowerCase(),
                             encoder.encode(req.getPassword()),
                             "EMPLOYEE", LocalDate.now().toString());
        userRepo.save(user);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getName(), user.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponse(token, user.getId(), user.getName(),
                                       user.getEmail(), user.getRole(), user.getJoinDate()));
    }

    // ── ME (current user from token) ──────────────────────────────────────
    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "No token"));
        }
        String token = authHeader.substring(7);
        if (!jwtUtil.isTokenValid(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid token"));
        }
        String email = jwtUtil.extractEmail(token);
        return userRepo.findByEmailIgnoreCase(email)
                .map(u -> ResponseEntity.ok(Map.of(
                        "id",       u.getId(),
                        "name",     u.getName(),
                        "email",    u.getEmail(),
                        "role",     u.getRole() != null ? u.getRole().toUpperCase() : "EMPLOYEE",
                        "joinDate", u.getJoinDate() != null ? u.getJoinDate() : "")))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    // ── HEALTH CHECK (used by Render.com to verify service is alive) ─────────
    @GetMapping("/ping")
    public ResponseEntity<?> ping() {
        return ResponseEntity.ok(Map.of("status", "ok", "service", "employee-management"));
    }
}
