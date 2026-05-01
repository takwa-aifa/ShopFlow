package com.miniprojet.java.repository;

import com.miniprojet.java.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Page<Review> findByProduct_IdAndApprouveTrue(Long productId, Pageable pageable);

    boolean existsByCustomer_IdAndProduct_Id(Long customerId, Long productId);

    @Query("SELECT AVG(r.note) FROM Review r WHERE r.product.id = :productId AND r.approuve = true")
    Double avgNoteByProductId(@Param("productId") Long productId);

    List<Review> findByApprouveFalse();
    List<Review> findByCustomer_Id(Long customerId);
}