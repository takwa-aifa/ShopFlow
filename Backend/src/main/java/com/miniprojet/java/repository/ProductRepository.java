package com.miniprojet.java.repository;

import com.miniprojet.java.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Page<Product> findByActifTrue(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.actif = true AND " +
            "(LOWER(p.nomProduit) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            " LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Product> searchFullText(@Param("q") String q, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.actif = true AND p.prixPromo IS NOT NULL AND p.prixPromo < p.prix")
    Page<Product> findEnPromotion(Pageable pageable);

    List<Product> findTop10ByActifTrueOrderByTotalVentesDesc();

    Page<Product> findBySeller_IdAndActifTrue(Long sellerId, Pageable pageable);
}