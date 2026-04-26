package com.miniprojet.java.service;

import com.miniprojet.java.dto.*;
import com.miniprojet.java.model.*;
import com.miniprojet.java.repository.*;
import com.miniprojet.java.exception.AuthenticationException; 

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Erreur spécifique : Email déjà pris
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AuthenticationException("Un compte existe déjà avec cet email.");
        }

        User user = User.builder()
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .role(request.getRole())
                .actif(true)
                .build();

        User savedUser = userRepository.save(user);

        if (request.getRole() == Role.SELLER && request.getSellerProfile() != null) {
            SellerProfile profile = SellerProfile.builder()
                    .user(savedUser)
                    .nomBoutique(request.getSellerProfile().getNomBoutique())
                    .description(request.getSellerProfile().getDescription())
                    .logo(request.getSellerProfile().getLogo())
                    .note(0.0)
                    .build();
            sellerProfileRepository.save(profile);
        }

        return AuthResponse.builder()
                .accessToken("dummy-access-token-" + savedUser.getEmail())
                .refreshToken("dummy-refresh-token")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        // Erreur spécifique : Utilisateur introuvable
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AuthenticationException("Aucun compte trouvé pour cet email."));

        // Erreur spécifique : Mot de passe incorrect
        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new AuthenticationException("Mot de passe incorrect.");
        }

        // Optionnel : Vérifier si le rôle correspond à l'onglet sélectionné au frontend
        // if (!user.getRole().name().equalsIgnoreCase(request.getRole())) {
        //     throw new AuthenticationException("Ce compte n'est pas autorisé sur cet espace.");
        // }

        return AuthResponse.builder()
                .accessToken("new-jwt-token")
                .refreshToken("new-refresh-token")
                .build();
    }

    // Dans AuthService.java, préférez ceci :
    public AuthResponse refreshToken(String token) {
        return AuthResponse.builder()
                .accessToken("new-access-token")
                .refreshToken(token)
                .build();
    }

    public void logout(String email) {
        // 1. Chercher l'utilisateur pour s'assurer qu'il existe
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AuthenticationException("Utilisateur introuvable pour la déconnexion."));

        try {
            // 2. Logique de déconnexion
            // Si vous stockez des tokens en DB, vous les supprimeriez ici :
            // tokenRepository.deleteByUser(user);

            System.out.println("Déconnexion réussie pour l'utilisateur : " + email);

        } catch (Exception e) {
            // En cas de problème technique lors de la déconnexion
            throw new RuntimeException("Une erreur est survenue lors de la déconnexion.");
        }
    }
}