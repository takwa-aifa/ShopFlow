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

    // Ajoutez ceci pour envoyer les infos au frontend
    private UserInfo user;

    @Data
    @Builder
    public static class UserInfo {
        private String prenom;
        private String nom;
        private String email;
    }
}