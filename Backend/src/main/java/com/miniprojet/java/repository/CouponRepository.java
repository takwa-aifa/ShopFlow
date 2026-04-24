package com.miniprojet.java.repository;

import com.miniprojet.java.model.Coupon;

import java.util.Optional;

public interface CouponRepository {
    Optional<Coupon> findByCode(String code);
    boolean existsByCode(String code);
}