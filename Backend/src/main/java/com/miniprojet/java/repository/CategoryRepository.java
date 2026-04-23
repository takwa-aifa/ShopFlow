package com.miniprojet.java.repository;

import com.miniprojet.java.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    default List<Category> findByParentIsNull() {
        return null;
    }
}
