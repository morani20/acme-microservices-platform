package com.acme.order.saga;

import com.acme.order.entity.OrderRecord;
import com.acme.order.messaging.OrderEventPublisher;
import com.acme.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

/**
 * Lightweight Saga orchestrator for the Order workflow.
 *
 *   PENDING
 *     -> PAYMENT_PROCESSING
 *       -> PAID            (success)            -> FULFILLED
 *       -> PAYMENT_FAILED  (compensation)       -> CANCELLED
 *
 * Each transition emits a domain event over RabbitMQ which the
 * notification-service consumes. In a production system, payment-service
 * and inventory-service would publish their own success/compensation events;
 * this orchestrator wires those steps together explicitly.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderSagaOrchestrator {

    private final OrderRepository repository;
    private final OrderEventPublisher publisher;

    @Async
    @Transactional
    public void start(OrderRecord order) {
        publisher.publish("CREATED", order.getId(), Map.of(
                "reference", order.getReference(),
                "total", order.getTotal()
        ));

        // Step 1: payment authorization
        order.setStatus("PAYMENT_PROCESSING");
        repository.save(order);
        publisher.publish("PAYMENT_REQUESTED", order.getId(), Map.of("amount", order.getTotal()));

        boolean paymentApproved = simulatePayment(order);

        if (!paymentApproved) {
            // Compensation: cancel order, notify customer
            order.setStatus("PAYMENT_FAILED");
            repository.save(order);
            publisher.publish("PAYMENT_FAILED", order.getId(), Map.of("reason", "Card declined"));

            order.setStatus("CANCELLED");
            repository.save(order);
            publisher.publish("CANCELLED", order.getId(), Map.of());
            return;
        }

        // Step 2: mark paid, then fulfill
        order.setStatus("PAID");
        repository.save(order);
        publisher.publish("PAID", order.getId(), Map.of("amount", order.getTotal()));

        order.setStatus("FULFILLED");
        repository.save(order);
        publisher.publish("FULFILLED", order.getId(), Map.of(
                "reference", order.getReference()
        ));
    }

    private boolean simulatePayment(OrderRecord order) {
        // Simple deterministic rule for demo:
        //  - reject every order with total > 5000 (compensating path)
        //  - approve everything else
        return order.getTotal().doubleValue() <= 5000.0;
    }
}
