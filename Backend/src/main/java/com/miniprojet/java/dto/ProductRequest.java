package com.miniprojet.java.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequest {

    @NotBlank(message = "Le nom du produit est obligatoire")
    private String nomProduit;

    private String description;

    @NotNull(message = "Le prix est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le prix doit être positif")
    private BigDecimal prix;

    private BigDecimal prixPromo;

    @NotNull(message = "Le stock est obligatoire")
    @Min(value = 0, message = "Le stock ne peut pas être négatif")
    private Integer stock;

    private String imageProduit;

    // ID de la sous-catégorie (optionnel)
    private String sousCategorieId;

    // Utilisé uniquement par ADMIN pour créer au nom d'un vendeur
    private Long sellerId;
}