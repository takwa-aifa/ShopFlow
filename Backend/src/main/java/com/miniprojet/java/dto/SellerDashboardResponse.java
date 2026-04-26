package com.miniprojet.java.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SellerDashboardResponse {
    private Long sellerId;
    private String sellerName;
    private String sellerEmail;
    private String boutiqueName;

    // Statistiques
    private Double totalSales;
    private String mostSoldProduct;
}