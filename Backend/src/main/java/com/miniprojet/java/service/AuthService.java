package com.miniprojet.java.service;

import com.miniprojet.java.dto.*;
import com.miniprojet.java.model.*;
import com.miniprojet.java.repository.*;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor

public class AuthService {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // 1. Vérifier si l'email existe déjà
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé");
        }

        // 2. Créer l'utilisateur
        User user = User.builder()
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .role(request.getRole())
                .actif(true)
                .build();

        User savedUser = userRepository.save(user);

        // 3. Si c'est un vendeur, créer son profil boutique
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

        // 4. Retourner les tokens (simulés ici, générez vos vrais JWT avec une classe JwtUtils)
        return AuthResponse.builder()
                .accessToken("dummy-access-token-" + savedUser.getEmail())
                .refreshToken("dummy-refresh-token")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new RuntimeException("Mot de passe incorrect");
        }

        return AuthResponse.builder()
                .accessToken("new-jwt-token")
                .refreshToken("new-refresh-token")
                .build();
    }

    public AuthResponse refreshToken(String token) {
        // Logique de rafraîchissement ici
        return new AuthResponse("new-access-token", token);
    }

    public void logout(String email) {
        // Logique de déconnexion (ex: supprimer le refresh token en DB)
    }
}