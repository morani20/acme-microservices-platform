package com.acme.notification.messaging;

import com.acme.notification.entity.Notification;
import com.acme.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final NotificationRepository repository;

    @RabbitListener(queues = RabbitConfig.QUEUE)
    public void handle(Map<String, Object> envelope) {
        String type = String.valueOf(envelope.getOrDefault("eventType", "UNKNOWN"));
        String orderId = String.valueOf(envelope.getOrDefault("orderId", ""));

        Notification.NotificationBuilder b = Notification.builder()
                .eventType(type)
                .referenceId(orderId)
                .read(false);

        switch (type) {
            case "CREATED" -> b.title("New order received").severity("INFO")
                    .message("A new order has been placed and is awaiting payment.");
            case "PAYMENT_REQUESTED" -> b.title("Payment requested").severity("INFO")
                    .message("Payment authorization has been requested for the order.");
            case "PAID" -> b.title("Payment captured").severity("SUCCESS")
                    .message("The order has been paid successfully.");
            case "FULFILLED" -> b.title("Order fulfilled").severity("SUCCESS")
                    .message("The order has been packed and handed off for delivery.");
            case "PAYMENT_FAILED" -> b.title("Payment failed").severity("ERROR")
                    .message("Card was declined; the saga is rolling the order back.");
            case "CANCELLED" -> b.title("Order cancelled").severity("WARNING")
                    .message("The order was cancelled as part of the compensating saga step.");
            default -> b.title("Order event: " + type).severity("INFO").message("");
        }
        repository.save(b.build());
        log.info("Recorded notification for event {} (order {})", type, orderId);
    }
}
