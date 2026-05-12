package com.acme.notification.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id @GeneratedValue
    private UUID id;

    @Column(nullable = false, length = 60)
    private String eventType;

    @Column(length = 64)
    private String referenceId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String message;

    @Column(nullable = false, length = 16)
    private String severity; // INFO, SUCCESS, WARNING, ERROR

    @Column(nullable = false)
    private boolean read;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
        if (severity == null) severity = "INFO";
    }
}
