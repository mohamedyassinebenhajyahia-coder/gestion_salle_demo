package tn.demo.venue.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthDtos {
    public static class LoginRequest {
        @NotBlank public String username;
        @NotBlank public String password;
    }

    public static class LoginResponse {
        public String token;
        public String displayName;
        public LoginResponse(String token, String displayName) {
            this.token = token;
            this.displayName = displayName;
        }
    }
}
