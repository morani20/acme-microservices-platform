package com.acme.order.controller;

import com.acme.order.dto.OrderDtos.*;
import com.acme.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Order workflow and saga endpoints")
public class OrderController {

    private final OrderService service;

    @GetMapping
    public ResponseEntity<Page<OrderResponse>> list(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort) {
        String[] parts = sort.split(",");
        Sort.Direction dir = parts.length > 1 && parts[1].equalsIgnoreCase("asc")
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        return ResponseEntity.ok(service.list(search, PageRequest.of(page, size, Sort.by(dir, parts[0]))));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() { return ResponseEntity.ok(service.stats()); }

    @GetMapping("/revenue-by-day")
    public ResponseEntity<List<Map<String, Object>>> revenueByDay(@RequestParam(defaultValue = "14") int days) {
        return ResponseEntity.ok(service.revenueByDay(days));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> get(@PathVariable UUID id) { return ResponseEntity.ok(service.get(id)); }

    @PostMapping
    @Operation(summary = "Create an order and start the Saga workflow")
    public ResponseEntity<OrderResponse> create(@Valid @RequestBody OrderRequest req) {
        return ResponseEntity.ok(service.create(req));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateStatus(@PathVariable UUID id, @Valid @RequestBody OrderStatusUpdate req) {
        return ResponseEntity.ok(service.updateStatus(id, req.status()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
