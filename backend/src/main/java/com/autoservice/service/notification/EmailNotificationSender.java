package com.autoservice.service.notification;

import com.autoservice.entity.Client;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.Vehicle;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class EmailNotificationSender implements NotificationSender {

    private final JavaMailSender mailSender;

    @Override
    public Reminder.Channel getChannel() {
        return Reminder.Channel.EMAIL;
    }

    @Override
    public boolean send(Client client, Vehicle vehicle, String message) {
        if (client.getEmail() == null || client.getEmail().isBlank()) {
            return false;
        }
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setTo(client.getEmail());
            mail.setSubject("Напомняне за сервизно обслужване - " + vehicle.getPlateNumber());
            mail.setText(message);
            mailSender.send(mail);
            return true;
        } catch (Exception e) {
            log.error("Грешка при изпращане на email до {}: {}", client.getEmail(), e.getMessage());
            return false;
        }
    }
}
