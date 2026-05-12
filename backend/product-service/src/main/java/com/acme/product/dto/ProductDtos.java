package com.acme.product.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class ProductDtos {

    public record ProductRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 1000) String description,
            @NotBlank @Size(max = 60) String category,
            @NotNull @DecimalMin("0.0") BigDecimal price,
            @NotNull @Min(0) Integer stock,
            String status,
            String imageUrl
    ) {}

    public record ProductResponse(
            UUID id,
            String name,
            String description,
            String category,
            BigDecimal price,
            Integer stock,
            String status,
            String imageUrl,
            Instant createdAt
    ) {}
}
