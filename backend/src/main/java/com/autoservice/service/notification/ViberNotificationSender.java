package com.autoservice.service.notification;

import com.autoservice.entity.Client;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.Vehicle;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Заготовка за Viber Business Messages API интеграция.
 */
@Slf4j
@Component
public class ViberNotificationSender implements NotificationSender {

    @Value("${app.notifications.viber.provider-api-key:}")
    private String apiKey;

    @Override
    public Reminder.Channel getChannel() {
        return Reminder.Channel.VIBER;
    }

    @Override
    public boolean send(Client client, Vehicle vehicle, String message) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("Viber провайдър не е конфигуриран. Пропускам изпращане до {}", client.getPhone());
            return false;
        }
        // TODO: реален call към Viber Business Messages REST API
        // докато няма реална интеграция, не отчитаме напомнянето като изпратено
        log.warn("Viber изпращането още не е имплементирано. Нищо не е изпратено до {}", client.getPhone());
        return false;
    }
}
