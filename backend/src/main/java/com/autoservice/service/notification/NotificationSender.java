package com.autoservice.service.notification;

import com.autoservice.entity.Client;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.Vehicle;

/**
 * Абстракция за изпращане на напомняния. Всеки канал (email/SMS/Viber)
 * си има собствена имплементация - логиката за напомняния не знае и не иска
 * да знае КАК се изпраща съобщението, само че трябва да се изпрати.
 */
public interface NotificationSender {

    Reminder.Channel getChannel();

    /**
     * @return true ако съобщението е изпратено успешно
     */
    boolean send(Client client, Vehicle vehicle, String message);
}
