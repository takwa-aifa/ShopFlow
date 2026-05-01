package com.miniprojet.java.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminStatsResponse {
    private BigDecimal totalRevenue;          // chiffre d'affaires global
    private List<TopProductDTO> topProducts;
    private List<TopSellerDTO> topSellers;
    private List<RecentOrderDTO> recentOrders;
}