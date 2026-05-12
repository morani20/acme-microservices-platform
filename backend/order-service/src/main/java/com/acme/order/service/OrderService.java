package com.acme.order.service;

import com.acme.order.dto.OrderDtos.*;
import com.acme.order.entity.OrderRecord;
import com.acme.order.exception.ApiException;
import com.acme.order.repository.OrderRepository;
import com.acme.order.saga.OrderSagaOrchestrator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository repository;
    private final OrderSagaOrchestrator saga;

    @Transactional
    public OrderResponse create(OrderRequest req) {
        OrderRecord order = OrderRecord.builder()
                .reference(generateReference())
                .customerName(req.customerName())
                .customerEmail(req.customerEmail().toLowerCase())
                .productName(req.productName())
                .quantity(req.quantity())
                .total(req.total())
                .notes(req.notes())
                .status("PENDING")
                .build();
        OrderRecord saved = repository.save(order);
        saga.start(saved);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> list(String search, Pageable pageable) {
        Page<OrderRecord> page = (search == null || search.isBlank())
                ? repository.findAll(pageable)
                : repository.findByCustomerNameContainingIgnoreCaseOrReferenceContainingIgnoreCase(search, search, pageable);
        return page.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public OrderResponse get(UUID id) {
        return repository.findById(id).map(this::toDto)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    @Transactional
    public OrderResponse updateStatus(UUID id, String status) {
        OrderRecord order = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setStatus(status);
        return toDto(repository.save(order));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) throw new ApiException(HttpStatus.NOT_FOUND, "Order not found");
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats() {
        Instant since = Instant.now().minus(30, ChronoUnit.DAYS);
        BigDecimal totalRevenue = repository.totalRevenue();
        BigDecimal revenue30d = repository.revenueSince(since);

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("totalOrders", repository.count());
        map.put("pending", repository.countByStatus("PENDING") + repository.countByStatus("PAYMENT_PROCESSING"));
        map.put("paid", repository.countByStatus("PAID"));
        map.put("fulfilled", repository.countByStatus("FULFILLED"));
        map.put("cancelled", repository.countByStatus("CANCELLED") + repository.countByStatus("PAYMENT_FAILED"));
        map.put("totalRevenue", totalRevenue);
        map.put("revenue30d", revenue30d);
        return map;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> revenueByDay(int days) {
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        return repository.revenueByDay(since).stream()
                .map(r -> Map.<String, Object>of("day", r.getDay(), "total", r.getTotal()))
                .collect(Collectors.toList());
    }

    private String generateReference() {
        return "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private OrderResponse toDto(OrderRecord o) {
        return new OrderResponse(o.getId(), o.getReference(), o.getCustomerName(), o.getCustomerEmail(),
                o.getProductName(), o.getQuantity(), o.getTotal(), o.getStatus(), o.getNotes(),
                o.getCreatedAt(), o.getUpdatedAt());
    }
}
