package com.miniprojet.java.repository;

import com.miniprojet.java.model.Order;
import com.miniprojet.java.model.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByCustomer_Id(Long customerId, Pageable pageable);

    Optional<Order> findByNumeroCommande(String numeroCommande);

    @Query("SELECT COALESCE(SUM(o.totalTTC), 0) FROM Order o " +
            "WHERE o.statut = com.miniprojet.java.model.OrderStatus.DELIVERED")
    BigDecimal sumChiffreAffaires();

    @Query("SELECT DISTINCT o FROM Order o JOIN o.lignes li " +
            "WHERE li.product.seller.id = :sellerId")
    Page<Order> findBySellerId(@Param("sellerId") Long sellerId, Pageable pageable);

    List<Order> findByStatut(OrderStatus statut);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.statut IN " +
            "(com.miniprojet.java.model.OrderStatus.PENDING, " +
            " com.miniprojet.java.model.OrderStatus.PAID, " +
            " com.miniprojet.java.model.OrderStatus.PROCESSING)")
    long countCommandesEnAttente();
    List<Order> findByCustomer_Id(Long customerId);
    @Query("SELECT o FROM Order o ORDER BY o.dateCommande DESC")
    List<Order> findRecentOrders(Pageable pageable);
}