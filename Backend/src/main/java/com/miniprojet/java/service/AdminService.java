package com.miniprojet.java.service;

import com.miniprojet.java.dto.*;
import com.miniprojet.java.model.Order;
import com.miniprojet.java.model.OrderStatus;
import com.miniprojet.java.repository.OrderRepository;
import com.miniprojet.java.repository.ProductRepository;
import com.miniprojet.java.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public AdminStatsResponse getAdminStats() {
        // 1. Total revenue from DELIVERED orders
        BigDecimal totalRevenue = orderRepository.sumChiffreAffaires();

        // 2. Top 5 products (by quantity sold)
        Pageable topProductPage = PageRequest.of(0, 5);
        List<Object[]> productStats = productRepository.findTopSellingProducts(topProductPage);
        List<TopProductDTO> topProducts = productStats.stream()
                .map(row -> TopProductDTO.builder()
                        .productId((Long) row[0])
                        .productName((String) row[1])
                        .totalSold((Long) row[2])
                        .revenue(((BigDecimal) row[3]).doubleValue())
                        .build())
                .collect(Collectors.toList());

        // 3. Top 5 sellers (by total revenue from their products)
        List<Object[]> sellerStats = userRepository.findTopSellers(topProductPage);
        List<TopSellerDTO> topSellers = sellerStats.stream()
                .map(row -> TopSellerDTO.builder()
                        .sellerId((Long) row[0])
                        .sellerName((String) row[1])
                        .boutiqueName((String) row[2])
                        .totalSold((Long) row[3])
                        .revenue(((BigDecimal) row[4]).doubleValue())
                        .build())
                .collect(Collectors.toList());

        // 4. Recent orders (last 10)
        Pageable recentPage = PageRequest.of(0, 10);
        List<Order> recentOrders = orderRepository.findRecentOrders(recentPage);
        List<RecentOrderDTO> recentOrdersDTO = recentOrders.stream()
                .map(order -> RecentOrderDTO.builder()
                        .orderId(order.getId())
                        .customerName(order.getCustomer().getPrenom() + " " + order.getCustomer().getNom())
                        .totalAmount(order.getTotalTTC())
                        .status(order.getStatut().name())
                        .orderDate(order.getDateCommande())
                        .build())
                .collect(Collectors.toList());

        return AdminStatsResponse.builder()
                .totalRevenue(totalRevenue)
                .topProducts(topProducts)
                .topSellers(topSellers)
                .recentOrders(recentOrdersDTO)
                .build();
    }
}