package com.acme.order.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class OrderDtos {

    public record OrderRequest(
            @NotBlank @Size(max = 120) String customerName,
            @NotBlank @Email String customerEmail,
            @NotBlank @Size(max = 200) String productName,
            @NotNull @Min(1) Integer quantity,
            @NotNull @DecimalMin("0.0") BigDecimal total,
            String notes
    ) {}

    public record OrderResponse(
            UUID id,
            String reference,
            String customerName,
            String customerEmail,
            String productName,
            Integer quantity,
            BigDecimal total,
            String status,
            String notes,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record OrderStatusUpdate(@NotBlank String status) {}
}
