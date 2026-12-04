package com.autoservice.service.notification;

import com.autoservice.entity.Client;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.Vehicle;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Заготовка за SMS доставчик (напр. Twilio, MSG91, българска SMS шлюз услуга).
 * Замести тялото на send() с реален HTTP call към API-то на избрания доставчик.
 */
@Slf4j
@Component
public class SmsNotificationSender implements NotificationSender {

    @Value("${app.notifications.sms.provider-api-key:}")
    private String apiKey;

    @Override
    public Reminder.Channel getChannel() {
        return Reminder.Channel.SMS;
    }

    @Override
    public boolean send(Client client, Vehicle vehicle, String message) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("SMS провайдър не е конфигуриран (app.notifications.sms.provider-api-key). Пропускам изпращане до {}", client.getPhone());
            return false;
        }
        // TODO: тук се прави реалният HTTP заявка към SMS API, напр.:
        // webClient.post().uri(providerUrl)...body(...)...retrieve()...
        // докато няма реална интеграция, не отчитаме напомнянето като изпратено
        log.warn("Sms изпращането още не е имплементирано. Нищо не е изпратено до {}", client.getPhone());
        return false;
    }
}
