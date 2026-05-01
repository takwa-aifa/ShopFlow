package com.miniprojet.java.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    @JsonProperty("access_token")
    private String accessToken;

    @JsonProperty("refresh_token")
    private String refreshToken;

    // Flat fields for easy frontend use
    private Long userId;
    private String name;
    private String role;

    // Optional nested user (can be removed if frontend doesn't need it)
    private UserInfo user;

    @Data
    @Builder
    public static class UserInfo {
        private Long id;
        private String prenom;
        private String nom;
        private String email;
        private String role;
    }
}