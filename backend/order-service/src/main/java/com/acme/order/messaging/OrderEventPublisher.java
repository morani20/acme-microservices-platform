package com.acme.order.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public void publish(String eventType, UUID orderId, Map<String, Object> payload) {
        Map<String, Object> envelope = Map.of(
                "eventId", UUID.randomUUID().toString(),
                "eventType", eventType,
                "orderId", orderId.toString(),
                "timestamp", Instant.now().toString(),
                "payload", payload
        );
        try {
            rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, "order." + eventType.toLowerCase(), envelope);
        } catch (AmqpException ex) {
            // Saga continues even if broker is briefly unavailable; events are best-effort with retries upstream.
            log.warn("Failed to publish event {}: {}", eventType, ex.getMessage());
        }
    }
}
