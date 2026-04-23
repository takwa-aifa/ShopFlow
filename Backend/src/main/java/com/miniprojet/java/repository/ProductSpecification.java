package com.miniprojet.java.repository;

import com.miniprojet.java.model.Category;
import com.miniprojet.java.model.Product;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public class ProductSpecification {

    public static Specification<Product> isActif() {
        return (root, query, cb) -> cb.isTrue(root.get("actif"));
    }

    public static Specification<Product> hasCategory(Long categoryId) {
        return (root, query, cb) -> {
            if (categoryId == null) return cb.conjunction();
            Join<Product, Category> cats = root.join("categories", JoinType.INNER);
            return cb.equal(cats.get("id"), categoryId);
        };
    }

    public static Specification<Product> prixBetween(BigDecimal min, BigDecimal max) {
        return (root, query, cb) -> {
            if (min == null && max == null) return cb.conjunction();
            if (min == null) return cb.lessThanOrEqualTo(root.get("prix"), max);
            if (max == null) return cb.greaterThanOrEqualTo(root.get("prix"), min);
            return cb.between(root.get("prix"), min, max);
        };
    }

    public static Specification<Product> hasSeller(Long sellerId) {
        return (root, query, cb) -> {
            if (sellerId == null) return cb.conjunction();
            return cb.equal(root.get("seller").get("id"), sellerId);
        };
    }

    public static Specification<Product> isEnPromo(Boolean promo) {
        return (root, query, cb) -> {
            if (promo == null || !promo) return cb.conjunction();
            return cb.and(
                    cb.isNotNull(root.get("prixPromo")),
                    cb.lessThan(root.get("prixPromo"), root.get("prix"))
            );
        };
    }
}