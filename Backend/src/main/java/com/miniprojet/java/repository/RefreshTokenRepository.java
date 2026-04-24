package com.miniprojet.java.repository;
import com.miniprojet.java.model.RefreshToken;
import com.miniprojet.java.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository <RefreshToken, Long>{
    Optional<RefreshToken> findByToken(String token);
    void deleteByUser(User user);
    boolean existsByUser(User user);
    Optional<RefreshToken> findByUser(User user);
}

