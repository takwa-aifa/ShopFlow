package com.miniprojet.java.repository;
import com.miniprojet.java.model.RefreshToken;
import com.miniprojet.java.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository{
    Optional<RefreshToken> findByToken(String token);
    void deleteByUser(User user);
    boolean existsByUser(User user);
    Optional<RefreshToken> findByUser(User user);
}
