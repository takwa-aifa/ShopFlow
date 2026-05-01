package com.miniprojet.java.repository;

import com.miniprojet.java.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    // Trouve les produits actifs avec pagination
    Page<Product> findByActifTrue(Pageable pageable);

    // Recherche textuelle sur le nom ou la description
    @Query("SELECT p FROM Product p WHERE p.actif = true AND " +
            "(LOWER(p.nomProduit) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            " LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Product> searchFullText(@Param("q") String q, Pageable pageable);

    // Produits en promotion
    @Query("SELECT p FROM Product p WHERE p.actif = true AND p.prixPromo IS NOT NULL AND p.prixPromo < p.prix")
    Page<Product> findEnPromotion(Pageable pageable);

    // Top 10 des ventes (utilise maintenant le champ ajouté dans Product)
    List<Product> findTop10ByActifTrueOrderByTotalVentesDesc();

    // Produits d'un vendeur spécifique
    Page<Product> findBySeller_IdAndActifTrue(Long sellerId, Pageable pageable);
    @Query("SELECT oi.product.id, oi.product.nomProduit, SUM(oi.quantite), SUM(oi.prixUnitaire * oi.quantite) " +
            "FROM OrderItem oi " +
            "WHERE oi.order.statut = com.miniprojet.java.model.OrderStatus.DELIVERED " +
            "GROUP BY oi.product.id, oi.product.nomProduit " +
            "ORDER BY SUM(oi.quantite) DESC")
    List<Object[]> findTopSellingProducts(Pageable pageable);
}