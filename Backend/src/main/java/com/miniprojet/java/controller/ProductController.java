package com.miniprojet.java.controller;

import com.miniprojet.java.model.Product;
import com.miniprojet.java.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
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
    }
}