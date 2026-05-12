package com.acme.product.config;

import com.acme.product.entity.Product;
import com.acme.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository repository;

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;
        repository.saveAll(List.of(
                Product.builder().name("Aurora Wireless Headphones").description("Studio-grade ANC over-ear headphones with 40h battery.")
                        .category("Audio").price(new BigDecimal("349.00")).stock(124).status("ACTIVE").build(),
                Product.builder().name("Lumen Desk Lamp").description("Warm-to-cool tunable LED with circadian presets.")
                        .category("Home").price(new BigDecimal("129.00")).stock(58).status("ACTIVE").build(),
                Product.builder().name("Atlas Travel Backpack 28L").description("Weatherproof carry-on with modular packing system.")
                        .category("Travel").price(new BigDecimal("219.00")).stock(36).status("ACTIVE").build(),
                Product.builder().name("Ember Smart Mug").description("Self-heating mug with app temperature control.")
                        .category("Kitchen").price(new BigDecimal("149.00")).stock(0).status("ARCHIVED").build(),
                Product.builder().name("Orbit Mechanical Keyboard").description("Aluminum 75% with hot-swap switches and RGB underglow.")
                        .category("Workspace").price(new BigDecimal("259.00")).stock(82).status("ACTIVE").build(),
                Product.builder().name("Nimbus Cloud Chair").description("Ergonomic mesh task chair with adaptive lumbar.")
                        .category("Workspace").price(new BigDecimal("789.00")).stock(14).status("ACTIVE").build(),
                Product.builder().name("Pulse Fitness Tracker").description("7-day battery, sleep coach, on-wrist VO2 max.")
                        .category("Wearables").price(new BigDecimal("199.00")).stock(210).status("ACTIVE").build(),
                Product.builder().name("Helio Solar Charger 30W").description("Foldable panel with USB-C PD output for travel.")
                        .category("Travel").price(new BigDecimal("99.00")).stock(72).status("DRAFT").build(),
                Product.builder().name("Quanta 4K Webcam").description("Sony sensor, AI framing, broadcast-grade audio.")
                        .category("Audio").price(new BigDecimal("239.00")).stock(45).status("ACTIVE").build(),
                Product.builder().name("Slate Standing Desk").description("Dual-motor electric standing desk in walnut.")
                        .category("Workspace").price(new BigDecimal("899.00")).stock(8).status("ACTIVE").build(),
                Product.builder().name("Vista Smart Display 10\"").description("Ambient picture frame and home control surface.")
                        .category("Home").price(new BigDecimal("279.00")).stock(60).status("ACTIVE").build(),
                Product.builder().name("Forge Cast Iron Skillet").description("Pre-seasoned 12-inch with comfort handle.")
                        .category("Kitchen").price(new BigDecimal("89.00")).stock(180).status("ACTIVE").build()
        ));
    }
}
