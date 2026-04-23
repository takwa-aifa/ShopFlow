package com.miniprojet.java.repository;

import com.miniprojet.java.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCart_IdAndProduct_IdAndVariant_Id(Long cartId, Long productId, Long variantId);
}