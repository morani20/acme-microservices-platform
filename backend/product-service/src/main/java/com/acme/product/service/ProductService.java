package com.acme.product.service;

import com.acme.product.dto.ProductDtos.*;
import com.acme.product.entity.Product;
import com.acme.product.exception.ApiException;
import com.acme.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository repository;

    @Transactional(readOnly = true)
    public Page<ProductResponse> list(String search, Pageable pageable) {
        Page<Product> page = (search == null || search.isBlank())
                ? repository.findAll(pageable)
                : repository.findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(search, search, pageable);
        return page.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public ProductResponse get(UUID id) {
        return repository.findById(id).map(this::toDto)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Product p = Product.builder()
                .name(req.name()).description(req.description()).category(req.category())
                .price(req.price()).stock(req.stock())
                .status(req.status() == null ? "ACTIVE" : req.status())
                .imageUrl(req.imageUrl())
                .build();
        return toDto(repository.save(p));
    }

    @Transactional
    public ProductResponse update(UUID id, ProductRequest req) {
        Product p = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        p.setName(req.name()); p.setDescription(req.description()); p.setCategory(req.category());
        p.setPrice(req.price()); p.setStock(req.stock());
        if (req.status() != null) p.setStatus(req.status());
        p.setImageUrl(req.imageUrl());
        return toDto(repository.save(p));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) throw new ApiException(HttpStatus.NOT_FOUND, "Product not found");
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats() {
        List<Map<String, Object>> byCategory = repository.countByCategory().stream()
                .map(c -> Map.<String, Object>of("category", c.getCategory(), "count", c.getCount()))
                .collect(Collectors.toList());
        return Map.of(
                "total", repository.count(),
                "active", repository.countByStatus("ACTIVE"),
                "archived", repository.countByStatus("ARCHIVED"),
                "byCategory", byCategory
        );
    }

    private ProductResponse toDto(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getDescription(), p.getCategory(),
                p.getPrice(), p.getStock(), p.getStatus(), p.getImageUrl(), p.getCreatedAt());
    }
}
