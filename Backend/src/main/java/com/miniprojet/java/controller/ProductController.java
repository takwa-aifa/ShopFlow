package com.miniprojet.java.controller;

<<<<<<< HEAD
import com.miniprojet.java.dto.ProductRequest;
import com.miniprojet.java.dto.ProductResponse;
import com.miniprojet.java.dto.PromoRequest;
import com.miniprojet.java.model.User;
import com.miniprojet.java.repository.UserRepository;
import com.miniprojet.java.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
=======
import com.miniprojet.java.model.Product;
import com.miniprojet.java.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

>>>>>>> e90a3090122c4948d3eaa99a4fcdc7a81ae64305
import java.util.List;

@RestController
@RequestMapping("/api/products")
<<<<<<< HEAD
@RequiredArgsConstructor
@Tag(name = "Produits", description = "Gestion du catalogue produits")
public class ProductController {

    private final ProductService productService;
    private final UserRepository userRepository;

    // GET /api/products
    @GetMapping
    @Operation(summary = "Liste paginée des produits avec filtres")
    public ResponseEntity<Page<ProductResponse>> getProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal prixMin,
            @RequestParam(required = false) BigDecimal prixMax,
            @RequestParam(required = false) Long sellerId,
            @RequestParam(required = false) Boolean promo,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy) {

        return ResponseEntity.ok(productService.getProducts(
                categoryId, prixMin, prixMax, sellerId, promo, page, size, sortBy));
    }

    // GET /api/products/search?q=
    @GetMapping("/search")
    @Operation(summary = "Recherche full-text par nom ou description")
    public ResponseEntity<Page<ProductResponse>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(productService.searchProducts(q, page, size));
    }

    // GET /api/products/top-selling
    @GetMapping("/top-selling")
    @Operation(summary = "Top 10 des produits les plus vendus")
    public ResponseEntity<List<ProductResponse>> topSelling() {
        return ResponseEntity.ok(productService.getTopSelling());
    }

    // GET /api/products/my
    @GetMapping("/my")
    @Operation(summary = "Produits du vendeur connecté")
    public ResponseEntity<Page<ProductResponse>> myProducts(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false)    String q) {

        return ResponseEntity.ok(
                productService.getMyProducts(resolve(userDetails), page, size, q));
    }

    // GET /api/products/{id}
    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un produit avec variantes, avis et note")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    // POST /api/products
    @PostMapping
    @Operation(summary = "Créer un produit (SELLER/ADMIN)")
    public ResponseEntity<ProductResponse> create(
            @Valid @RequestBody ProductRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.createProduct(request, resolve(userDetails)));
    }

    // PUT /api/products/{id}
    @PutMapping("/{id}")
    @Operation(summary = "Modifier un produit")
    public ResponseEntity<ProductResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                productService.updateProduct(id, request, resolve(userDetails)));
    }

    // PUT /api/products/{id}/promo
    @PutMapping("/{id}/promo")
    @Operation(summary = "Appliquer un prix promotionnel")
    public ResponseEntity<ProductResponse> addPromo(
            @PathVariable Long id,
            @Valid @RequestBody PromoRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                productService.addPromo(id, request, resolve(userDetails)));
    }

    // DELETE /api/products/{id}
    @DeleteMapping("/{id}")
    @Operation(summary = "Désactiver un produit (soft delete)")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        productService.deleteProduct(id, resolve(userDetails));
        return ResponseEntity.noContent().build();
    }

    private User resolve(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
=======
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        // Fetches all the products currently stored in your database
        List<Product> products = productRepository.findAll();

        return ResponseEntity.ok(products);
    }

    // NEW ENDPOINT: POST /api/products
    @PostMapping
    public ResponseEntity<?> createProduct(@RequestBody Product product) {
        try {
            // 1. Set default values
            product.setDateDeCreation(java.time.LocalDateTime.now());
            product.setActif(true);

            // 2. Save
            productRepository.save(product);

            // 3. Return a simple Map instead of the Product object to avoid serialization loops/errors
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(java.util.Map.of("message", "Produit ajouté avec succès"));
        } catch (Exception e) {
            e.printStackTrace(); // This will show the full error in your console
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", "Erreur: " + e.getMessage()));
        }
>>>>>>> e90a3090122c4948d3eaa99a4fcdc7a81ae64305
    }
}