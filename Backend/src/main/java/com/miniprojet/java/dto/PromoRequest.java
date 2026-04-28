package com.miniprojet.java.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromoRequest {

    @NotNull(message = "Le prix promo est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le prix promo doit être positif")
    private BigDecimal prixPromo;
}