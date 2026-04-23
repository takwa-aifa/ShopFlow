package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    // Primary Key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Seller (must be a user with role SELLER)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    // Product name
    @Column(name = "nom_produit", nullable = false)
    private String nomProduit;

    // Description
    @Column(columnDefinition = "TEXT")
    private String description;

    // Price
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prix;

    // Promo price
    @Column(name = "prix_promo", precision = 10, scale = 2)
    private BigDecimal prixPromo;

    // Stock
    private Integer stock;

    // Active or not
    private boolean actif;

    // Creation date
    @Column(name = "date_de_creation")
    private LocalDateTime dateDeCreation;

    /*
    // Category (SubCategory)
    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category sousCategorie;

     */

    // Product Image (single image as requested)
    @Column(name = "image_produit")
    private String imageProduit;
}