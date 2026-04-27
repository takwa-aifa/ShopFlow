package com.miniprojet.java.service;

import com.miniprojet.java.dto.*;
import com.miniprojet.java.model.*;
import com.miniprojet.java.repository.*;
import com.miniprojet.java.exception.AuthenticationException;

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
    private final JwtService jwtService; // Injection du service pour les vrais tokens

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AuthenticationException("Un compte existe déjà avec cet email.");
        }

        // 1. Création de l'utilisateur
        User user = User.builder()
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .role(request.getRole())
                .actif(true)
                .build();

        User savedUser = userRepository.save(user);

        // 2. Création du profil vendeur si nécessaire (Correction du bug "Profil introuvable")
        if (request.getRole() == Role.SELLER && request.getSellerProfile() != null) {
            SellerProfile profile = SellerProfile.builder()
                    .user(savedUser)
                    .nomBoutique(request.getSellerProfile().getNomBoutique())
                    .description(request.getSellerProfile().getDescription())
                    .logo(request.getSellerProfile().getLogo())
                    .build();
            sellerProfileRepository.save(profile);
        }

        // 3. Génération du vrai Token
        String token = jwtService.generateToken(savedUser);

        return AuthResponse.builder()
                .accessToken(token)
                .user(AuthResponse.UserInfo.builder()
                        .prenom(savedUser.getPrenom())
                        .nom(savedUser.getNom())
                        .email(savedUser.getEmail())
                        .build())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AuthenticationException("Identifiants incorrects."));

        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new AuthenticationException("Identifiants incorrects.");
        }

        // Génération du vrai Token
        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .accessToken(token)
                .user(AuthResponse.UserInfo.builder()
                        .prenom(user.getPrenom())
                        .nom(user.getNom())
                        .email(user.getEmail())
                        .build())
                .build();
    }

    // FIX: Méthode manquante pour le Refresh Token
    public AuthResponse refreshToken(String refreshToken) {
        // Dans une version simplifiée, on récupère l'utilisateur du token
        // et on en génère un nouveau
        String email = jwtService.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AuthenticationException("Token invalide"));

        String newAccessToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshToken)
                .build();
    }

    // FIX: Méthode manquante pour le Logout
    public void logout(String email) {
        // En JWT (Stateless), le logout se fait principalement côté Frontend
        // en supprimant le token du localStorage.
        // Ici, on peut ajouter une logique de logging ou de blacklist si besoin.
        System.out.println("Déconnexion de l'utilisateur : " + email);
    }
}