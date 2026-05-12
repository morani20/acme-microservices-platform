package com.acme.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public class CustomerDtos {

    public record CustomerRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email String email,
            @Size(max = 40) String phone,
            @Size(max = 120) String company,
            String status
    ) {}

    public record CustomerResponse(
            UUID id,
            String name,
            String email,
            String phone,
            String company,
            String status,
            Instant createdAt
    ) {}
}
