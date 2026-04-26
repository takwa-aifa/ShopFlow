package com.miniprojet.java.repository;

import com.miniprojet.java.model.SellerProfile;
import com.miniprojet.java.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long> {
    Optional<SellerProfile> findByUser_Id(Long userId);
    Optional<SellerProfile> findByUser(User user);
}
