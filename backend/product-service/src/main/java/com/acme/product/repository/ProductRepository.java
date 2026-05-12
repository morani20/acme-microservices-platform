package com.acme.product.repository;

import com.acme.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {
    Page<Product> findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(String n, String c, Pageable pageable);
    long countByStatus(String status);

    @Query("select p.category as category, count(p) as count from Product p group by p.category")
    List<CategoryCount> countByCategory();

    interface CategoryCount {
        String getCategory();
        Long getCount();
    }

    Optional<Product> findFirstByOrderByCreatedAtDesc();
}
