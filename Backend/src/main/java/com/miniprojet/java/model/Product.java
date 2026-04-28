package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;


@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_id", nullable = false)
    @JsonIgnoreProperties({
            "hibernateLazyInitializer",
            "handler",
            "role",
            "authorities",
            "password",
            "email",
            "products"
    })
    private User seller;

    @Column(name = "nom_produit", nullable = false)
    private String nomProduit;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prix;

    @Column(name = "prix_promo", precision = 10, scale = 2)
    private BigDecimal prixPromo;

    private Integer stock;

    private boolean actif;

    @Column(name = "total_ventes")
    private Integer totalVentes = 0;

    @Column(name = "date_de_creation")
    private LocalDateTime dateDeCreation;

    @ManyToOne
    @JoinColumn(name = "category_id")
    @JsonIgnoreProperties("products") // <--- ADD THIS to stop Product -> Category -> Products loop
    private Category sousCategorie;

    @Column(name = "image_produit")
    private String imageProduit;

    // Automatisation de la date de création
    @PrePersist
    protected void onCreate() {
        dateDeCreation = LocalDateTime.now();
    }
}