package com.miniprojet.java.controller;

import com.miniprojet.java.dto.ProductRequest;
import com.miniprojet.java.dto.ProductResponse;
import com.miniprojet.java.dto.PromoRequest;
import com.miniprojet.java.model.Product;
import com.miniprojet.java.model.User;
import com.miniprojet.java.repository.ProductRepository;
import com.miniprojet.java.repository.UserRepository;
import com.miniprojet.java.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")  // <-- Add this if not already in your config
public class ProductController {

    private final ProductService productService;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    // ============================================
    // CONSTRUCTOR (fixes the "might not have been initialized" error)
    // ============================================
    public ProductController(ProductService productService,
                             UserRepository userRepository,
                             ProductRepository productRepository) {
        this.productService = productService;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // ============================================
    // ORIGINAL LOGIC: GET ALL PRODUCTS (from DB)
    // ============================================
    @GetMapping("/all")
    @Operation(summary = "Récupérer tous les produits de la base de données")
    public ResponseEntity<List<Product>> getAllProducts() {
        List<Product> products = productRepository.findAll();
        return ResponseEntity.ok(products);
    }

    // ============================================
    // NEW ENDPOINT: CREATE PRODUCT (basic version)
    // ============================================
    @PostMapping("/basic")
    @Operation(summary = "Créer un produit (version basique)")
    public ResponseEntity<?> createProductBasic(@RequestBody Product product) {
        try {
            product.setDateDeCreation(java.time.LocalDateTime.now());
            product.setActif(true);
            productRepository.save(product);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(java.util.Map.of("message", "Produit ajouté avec succès"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    // ============================================
    // ADVANCED ENDPOINTS
    // ============================================

    @GetMapping
    @Operation(summary = "Liste paginée des produits avec filtres")
    public ResponseEntity<Page<ProductResponse>> getProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal prixMin,
            @RequestParam(required = false) BigDecimal prixMax,
            @RequestParam(required = false) Long sellerId,
            @RequestParam(required = false) Boolean promo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy) {

        return ResponseEntity.ok(productService.getProducts(
                categoryId, prixMin, prixMax, sellerId, promo, page, size, sortBy));
    }

    @GetMapping("/search")
    @Operation(summary = "Recherche full-text par nom ou description")
    public ResponseEntity<Page<ProductResponse>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(productService.searchProducts(q, page, size));
    }

    @GetMapping("/top-selling")
    @Operation(summary = "Top 10 des produits les plus vendus")
    public ResponseEntity<List<ProductResponse>> topSelling() {
        return ResponseEntity.ok(productService.getTopSelling());
    }

    @GetMapping("/my")
    @Operation(summary = "Produits du vendeur connecté")
    public ResponseEntity<Page<ProductResponse>> myProducts(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String q) {

        return ResponseEntity.ok(
                productService.getMyProducts(resolve(userDetails), page, size, q));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un produit avec variantes, avis et note")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @PostMapping
    @Operation(summary = "Créer un produit (SELLER/ADMIN)")
    public ResponseEntity<ProductResponse> create(
            @Valid @RequestBody ProductRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.createProduct(request, resolve(userDetails)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un produit")
    public ResponseEntity<Product> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                productService.updateProduct(id, request, resolve(userDetails).getId()));
    }

    @PutMapping("/{id}/promo")
    @Operation(summary = "Appliquer un prix promotionnel")
    public ResponseEntity<ProductResponse> addPromo(
            @PathVariable Long id,
            @Valid @RequestBody PromoRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                productService.addPromo(id, request, resolve(userDetails)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Désactiver un produit (soft delete)")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        productService.deleteProduct(id, resolve(userDetails));
        return ResponseEntity.noContent().build();
    }

    // ============================================
    // PRIVATE HELPER
    // ============================================
    private User resolve(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    }
    @PutMapping("/{id}/toggle-status")
    @Operation(summary = "Activer / Désactiver un produit")
    public ResponseEntity<?> toggleStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        productService.toggleStatus(id, currentUser.getId());
        return ResponseEntity.ok(Map.of("message", "Statut mis à jour"));
    }
}