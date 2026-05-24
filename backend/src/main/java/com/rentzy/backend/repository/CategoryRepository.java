package com.rentzy.backend.repository;

import com.rentzy.backend.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Tìm danh mục theo tên (Hữu ích khi tìm kiếm)
    Optional<Category> findByName(String name);
}