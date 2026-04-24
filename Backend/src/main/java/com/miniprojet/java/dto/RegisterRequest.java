package com.miniprojet.java.dto;


import com.miniprojet.java.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    private String prenom;
    private String nom;
    private String email;
    private String motDePasse;
    private Role role;
    private SellerProfileDTO sellerProfile; // Only present if role is SELLER

    @Data
    public static class SellerProfileDTO {
        private String nomBoutique;
        private String description;
        private String logo;
    }
}