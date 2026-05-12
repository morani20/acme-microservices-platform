package com.acme.auth.service;

import com.acme.auth.dto.AuthDtos.*;
import com.acme.auth.entity.UserAccount;
import com.acme.auth.exception.ApiException;
import com.acme.auth.repository.UserAccountRepository;
import com.acme.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (repository.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already in use");
        }
        UserAccount user = UserAccount.builder()
                .name(req.name())
                .email(req.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role("ADMIN")
                .build();
        UserAccount saved = repository.save(user);
        return buildResponse(saved);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        UserAccount user = repository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return buildResponse(user);
    }

    private AuthResponse buildResponse(UserAccount user) {
        String token = jwtService.generateToken(
                user.getId().toString(),
                Map.of("email", user.getEmail(), "role", user.getRole(), "name", user.getName())
        );
        return new AuthResponse(
                token,
                "Bearer",
                jwtService.getExpirationMs() / 1000,
                new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getCreatedAt())
        );
    }
}
