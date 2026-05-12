package com.acme.auth.config;

import com.acme.auth.entity.UserAccount;
import com.acme.auth.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!repository.existsByEmailIgnoreCase("admin@acme.io")) {
            repository.save(UserAccount.builder()
                    .name("Acme Admin")
                    .email("admin@acme.io")
                    .passwordHash(passwordEncoder.encode("Admin12345!"))
                    .role("ADMIN")
                    .build());
        }
    }
}
