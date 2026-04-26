package com.miniprojet.java.controller;

import com.miniprojet.java.dto.SellerDashboardResponse;
import com.miniprojet.java.model.Role;
import com.miniprojet.java.model.User;
import com.miniprojet.java.repository.UserRepository;
import com.miniprojet.java.repository.SellerProfileRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Endpoints pour les espaces utilisateurs")
public class DashboardController {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;

    @GetMapping("/seller")
    @Operation(summary = "Récupérer les informations de l'espace vendeur")
    public ResponseEntity<?> getSellerDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        // Récupérer l'utilisateur connecté via son email (username dans UserDetails)
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // Vérifier le rôle
        if (user.getRole() != Role.SELLER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Accès refusé : Réservé aux vendeurs.");
        }

        // Récupérer le profil vendeur (Boutique)
        var sellerProfile = sellerProfileRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Profil boutique introuvable"));

        // Construire la réponse (Les statistiques sont simulées ici pour l'exemple)
        SellerDashboardResponse response = SellerDashboardResponse.builder()
                .sellerId(user.getId())
                .sellerName(user.getPrenom() + " " + user.getNom())
                .sellerEmail(user.getEmail())
                .boutiqueName(sellerProfile.getNomBoutique())
                .totalSales(1450.50) // À remplacer par votre vraie logique de calcul
                .mostSoldProduct("Clavier Mécanique RGB") // À remplacer par votre vraie logique
                .build();

        return ResponseEntity.ok(response);
    }
}