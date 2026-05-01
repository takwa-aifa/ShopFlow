package com.miniprojet.java.repository;

import com.miniprojet.java.model.User;
import com.miniprojet.java.model.Role;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(Role role);
    List<User> findByActif(boolean actif);
    @Query("SELECT u.id, CONCAT(u.prenom, ' ', u.nom), sp.nomBoutique, " +
            "SUM(oi.quantite), SUM(oi.prixUnitaire * oi.quantite) " +
            "FROM User u " +
            "JOIN SellerProfile sp ON sp.user = u " +
            "JOIN Product p ON p.seller = u " +
            "JOIN OrderItem oi ON oi.product = p " +
            "WHERE oi.order.statut = com.miniprojet.java.model.OrderStatus.DELIVERED " +
            "GROUP BY u.id, u.prenom, u.nom, sp.nomBoutique " +
            "ORDER BY SUM(oi.prixUnitaire * oi.quantite) DESC")
    List<Object[]> findTopSellers(Pageable pageable);
}