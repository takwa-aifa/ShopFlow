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
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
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
                    .build();
            sellerProfileRepository.save(profile);
        }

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

        String roleDemande = request.getRoleRequested();

        if ("VENDEUR".equalsIgnoreCase(roleDemande)) {
            if (user.getRole() != Role.SELLER) {
                throw new AuthenticationException("Ce compte n'est pas enregistré comme vendeur.");
            }
        } else if ("CLIENT".equalsIgnoreCase(roleDemande)) {
            if (user.getRole() == Role.SELLER) {
                throw new AuthenticationException("Ce compte est un compte vendeur. Connectez-vous via l'onglet Vendeur.");
            }
        }// In AuthService.java login(), add this branch:
        else if ("ADMIN".equalsIgnoreCase(roleDemande)) {
        if (user.getRole() != Role.ADMIN) {
            throw new AuthenticationException("Ce compte n'est pas administrateur.");
        }
    }

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .accessToken(token)
                .userId(user.getId())           // also useful for the frontend
                .name(user.getPrenom() + " " + user.getNom())  // also useful
                .role(user.getRole().name())    // ✅ "ADMIN", "SELLER", "CUSTOMER"
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId())
                        .prenom(user.getPrenom())
                        .nom(user.getNom())
                        .email(user.getEmail())
                        .role(user.getRole().name())
                        .build())
                .build();
    }

    // --- NOUVELLE MÉTHODE : CHANGEMENT DE MOT DE PASSE ---
    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        // 1. Récupération de l'utilisateur
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AuthenticationException("Utilisateur non trouvé."));

        // 2. Vérification de l'ancien mot de passe
        if (!passwordEncoder.matches(request.getOldPassword(), user.getMotDePasse())) {
            throw new AuthenticationException("L'ancien mot de passe est incorrect.");
        }

        // 3. Vérification de la confirmation du nouveau mot de passe
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AuthenticationException("Les nouveaux mots de passe ne correspondent pas.");
        }

        // 4. Mise à jour et hachage du nouveau mot de passe
        user.setMotDePasse(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        String email = jwtService.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AuthenticationException("Token invalide"));

        String newAccessToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshToken)
                .build();
    }

    public void logout(String email) {
        System.out.println("Déconnexion de l'utilisateur : " + email);
    }
}