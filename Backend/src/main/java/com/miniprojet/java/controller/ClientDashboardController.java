package com.miniprojet.java.controller;

import com.miniprojet.java.dto.ClientDashboardResponse;
import com.miniprojet.java.dto.OrderDTO;
import com.miniprojet.java.dto.ReviewDTO;
import com.miniprojet.java.model.Role;
import com.miniprojet.java.model.User;
import com.miniprojet.java.repository.UserRepository;
import com.miniprojet.java.repository.OrderService;    // you need to create this service
import com.miniprojet.java.repository.ReviewService;  // you need to create this service
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
public class ClientDashboardController {

    private final UserRepository userRepository;
    private final OrderService orderService;
    private final ReviewService reviewService;

    @GetMapping("/profile")
    @Operation(summary = "Récupérer le profil du client connecté")
    public ResponseEntity<?> getClientProfile(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (user.getRole() != Role.CUSTOMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Accès refusé : réservé aux clients.");
        }

        ClientDashboardResponse response = ClientDashboardResponse.builder()
                .clientId(user.getId())
                .clientName(user.getPrenom() + " " + user.getNom())
                .clientEmail(user.getEmail())
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders")
    @Operation(summary = "Récupérer les commandes du client connecté")
    public ResponseEntity<?> getClientOrders(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (user.getRole() != Role.CUSTOMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Accès refusé : réservé aux clients.");
        }

        List<OrderDTO> orders = orderService.getOrdersByClient(user.getId());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/reviews")
    @Operation(summary = "Récupérer les avis du client connecté")
    public ResponseEntity<?> getClientReviews(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (user.getRole() != Role.CUSTOMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Accès refusé : réservé aux clients.");
        }

        List<ReviewDTO> reviews = reviewService.getReviewsByClient(user.getId());
        return ResponseEntity.ok(reviews);
    }
}