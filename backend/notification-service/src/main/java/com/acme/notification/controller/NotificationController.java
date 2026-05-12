package com.acme.notification.controller;

import com.acme.notification.entity.Notification;
import com.acme.notification.repository.NotificationRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "User notification feed")
public class NotificationController {

    private final NotificationRepository repository;

    @GetMapping
    public ResponseEntity<Page<Notification>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(repository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(Map.of(
                "total", repository.count(),
                "unread", repository.countByReadFalse()
        ));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(@PathVariable UUID id) {
        Notification n = repository.findById(id).orElseThrow();
        n.setRead(true);
        return ResponseEntity.ok(repository.save(n));
    }

    @PostMapping("/mark-all-read")
    public ResponseEntity<Map<String, Object>> markAllRead() {
        long updated = repository.findAll().stream()
                .filter(n -> !n.isRead())
                .peek(n -> n.setRead(true))
                .map(repository::save)
                .count();
        return ResponseEntity.ok(Map.of("updated", updated));
    }
}
