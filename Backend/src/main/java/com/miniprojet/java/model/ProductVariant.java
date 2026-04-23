package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;
import com.miniprojet.java.model.Product;
import java.math.BigDecimal;

@Entity
@Table(name = "product_variants")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    // Primary Key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign Key → Product (uses product.id)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    // Type / Modèle (ex: "iPhone 13 Pro", "Size L", etc.)
    @Column(name = "type_modele", nullable = false)
    private String typeModele;

    // Price difference
    @Column(name = "prix_delta", precision = 10, scale = 2)
    private BigDecimal prixDelta;
}