package com.miniprojet.java.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TopSellerDTO {
    private Long sellerId;
    private String sellerName;
    private String boutiqueName;
    private Long totalSold;
    private Double revenue;
}