package com.vijay.employeemanagement.dto;

/**
 * Auth response — shape expected by the frontend:
 * {
 *   "token": "...",
 *   "user": { "id", "name", "email", "role", "joinDate" }
 * }
 */
public class AuthResponse {

    private String token;
    private UserInfo user;

    public AuthResponse(String token, Long id, String name,
                        String email, String role, String joinDate) {
        this.token = token;
        this.user  = new UserInfo(id, name, email, role, joinDate);
    }

    public String   getToken() { return token; }
    public UserInfo getUser()  { return user;  }

    // ── nested user object ──────────────────────────────────────────────
    public static class UserInfo {
        private Long   id;
        private String name;
        private String email;
        private String role;
        private String joinDate;

        public UserInfo(Long id, String name, String email,
                        String role, String joinDate) {
            this.id       = id;
            this.name     = name;
            this.email    = email;
            this.role     = role.toUpperCase();   // always uppercase: ADMIN / HR / EMPLOYEE
            this.joinDate = joinDate;
        }

        public Long   getId()      { return id;       }
        public String getName()    { return name;     }
        public String getEmail()   { return email;    }
        public String getRole()    { return role;     }
        public String getJoinDate(){ return joinDate; }
    }
}
