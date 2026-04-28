package com.miniprojet.java.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private Long id;
    private String nomProduit;
    private String description;
    private BigDecimal prix;
    private BigDecimal prixPromo;
    private Integer stock;
    private boolean actif;
    private String imageProduit;
    private LocalDateTime dateDeCreation;
    private Integer totalVentes;

    private SellerInfo seller;
    private CategoryInfo sousCategorie;
    private List<VariantInfo> variantes;
    private Double noteMoyenne;
    private Long nombreAvis;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SellerInfo {
        private Long id;
        private String nomBoutique;
        private String email;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryInfo {
        private String id;
        private String nom;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantInfo {
        private Long id;
        private String typeModele;
        private BigDecimal prixDelta;
    }
}