package com.acme.user.config;

import com.acme.user.entity.Customer;
import com.acme.user.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CustomerRepository repository;

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;
        repository.saveAll(List.of(
                Customer.builder().name("Ava Sterling").email("ava@northwind.io").company("Northwind Labs").phone("+1 415 555 0142").status("ACTIVE").build(),
                Customer.builder().name("Marcus Hale").email("marcus@meridian.co").company("Meridian Group").phone("+1 415 555 0133").status("ACTIVE").build(),
                Customer.builder().name("Lina Park").email("lina@helix.dev").company("Helix Studio").phone("+1 415 555 0119").status("INVITED").build(),
                Customer.builder().name("Noah Reyes").email("noah@kettle.app").company("Kettle").phone("+1 415 555 0181").status("ACTIVE").build(),
                Customer.builder().name("Priya Shah").email("priya@arcade.fm").company("Arcade FM").phone("+1 415 555 0122").status("SUSPENDED").build(),
                Customer.builder().name("Diego Romero").email("diego@strata.io").company("Strata").phone("+1 415 555 0177").status("ACTIVE").build(),
                Customer.builder().name("Yuki Tanaka").email("yuki@orbit.studio").company("Orbit Studio").phone("+1 415 555 0144").status("ACTIVE").build(),
                Customer.builder().name("Hana Okafor").email("hana@looma.co").company("Looma").phone("+1 415 555 0155").status("INVITED").build()
        ));
    }
}
