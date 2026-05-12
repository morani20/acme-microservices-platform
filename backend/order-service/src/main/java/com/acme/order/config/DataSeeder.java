package com.acme.order.config;

import com.acme.order.entity.OrderRecord;
import com.acme.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Configuration
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final OrderRepository repository;

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;

        List<OrderRecord> seed = List.of(
                make("Ava Sterling", "ava@northwind.io", "Aurora Wireless Headphones", 2, "698.00", "FULFILLED", 1),
                make("Marcus Hale", "marcus@meridian.co", "Slate Standing Desk", 1, "899.00", "PAID", 2),
                make("Lina Park", "lina@helix.dev", "Orbit Mechanical Keyboard", 3, "777.00", "FULFILLED", 3),
                make("Noah Reyes", "noah@kettle.app", "Pulse Fitness Tracker", 1, "199.00", "FULFILLED", 5),
                make("Priya Shah", "priya@arcade.fm", "Nimbus Cloud Chair", 1, "789.00", "CANCELLED", 7),
                make("Diego Romero", "diego@strata.io", "Quanta 4K Webcam", 4, "956.00", "FULFILLED", 9),
                make("Yuki Tanaka", "yuki@orbit.studio", "Lumen Desk Lamp", 6, "774.00", "PAID", 11),
                make("Hana Okafor", "hana@looma.co", "Atlas Travel Backpack 28L", 1, "219.00", "PENDING", 0),
                make("Ava Sterling", "ava@northwind.io", "Vista Smart Display 10\"", 2, "558.00", "FULFILLED", 14),
                make("Marcus Hale", "marcus@meridian.co", "Forge Cast Iron Skillet", 3, "267.00", "FULFILLED", 16),
                make("Lina Park", "lina@helix.dev", "Helio Solar Charger 30W", 1, "99.00", "PAID", 18),
                make("Noah Reyes", "noah@kettle.app", "Aurora Wireless Headphones", 1, "349.00", "FULFILLED", 21),
                make("Diego Romero", "diego@strata.io", "Slate Standing Desk", 6, "5394.00", "PAYMENT_FAILED", 23),
                make("Yuki Tanaka", "yuki@orbit.studio", "Orbit Mechanical Keyboard", 2, "518.00", "FULFILLED", 25),
                make("Hana Okafor", "hana@looma.co", "Pulse Fitness Tracker", 5, "995.00", "FULFILLED", 28)
        );
        repository.saveAll(seed);
    }

    private OrderRecord make(String name, String email, String product, int qty, String total, String status, int daysAgo) {
        Instant created = Instant.now().minus(daysAgo, ChronoUnit.DAYS);
        OrderRecord o = OrderRecord.builder()
                .reference("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .customerName(name).customerEmail(email).productName(product)
                .quantity(qty).total(new BigDecimal(total)).status(status).build();
        o.setCreatedAt(created);
        return o;
    }
}
