package com.autoservice.service;

import com.autoservice.dto.DashboardResponse;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.Vehicle;
import com.autoservice.repository.ReminderRepository;
import com.autoservice.repository.VehicleRepository;
import com.autoservice.service.notification.NotificationSender;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Централна логика за напомнянията:
 *  1) ежедневно (cron) проверява кои коли наближават дата/пробег за обслужване
 *     и създава PENDING напомняния,
 *  2) изпраща PENDING напомнянията, дължими скоро, през наличните канали
 *     (email/SMS/Viber - каквото клиентът има настроено / е налично),
 *  3) маркира просрочените напомняния.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final VehicleRepository vehicleRepository;
    private final List<NotificationSender> notificationSenders;

    @Value("${app.notifications.reminder-days-before:3}")
    private int daysBefore;

    /**
     * Всеки ден в 08:00 - генерира нови напомняния на база прогнозиран пробег
     * (за коли, при които next_service_mileage предстои да бъде достигнат
     * според estimated_yearly_mileage), плюс маркира просрочените.
     */
    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public void generateAndProcessDailyReminders() {
        log.info("Стартиране на ежедневна проверка за напомняния...");
        markOverdueReminders();
        sendDueReminders();
        log.info("Ежедневната проверка за напомняния приключи.");
    }

    private void markOverdueReminders() {
        List<Reminder> sent = reminderRepository.findByDueDateAndStatus(LocalDate.now().minusDays(1), Reminder.ReminderStatus.SENT);
        // просрочени = SENT напомняния, чиято дата е минала и клиентът не се е върнал
        for (Reminder r : sent) {
            if (r.getDueDate().isBefore(LocalDate.now()) && !Boolean.TRUE.equals(r.getResultedInVisit())) {
                r.setStatus(Reminder.ReminderStatus.OVERDUE);
                reminderRepository.save(r);
            }
        }
    }

    private void sendDueReminders() {
        LocalDate threshold = LocalDate.now().plusDays(daysBefore);

        List<Reminder> pending = reminderRepository.findByDueDateAndStatus(LocalDate.now(), Reminder.ReminderStatus.PENDING);
        pending.addAll(reminderRepository.findByDueDateAndStatus(threshold, Reminder.ReminderStatus.PENDING));

        for (Reminder reminder : pending) {
            sendReminder(reminder);
        }
    }

    /**
     * Опитва да изпрати напомняне последователно през наличните канали
     * (email -> SMS -> Viber), докато някой успее.
     */
    @Transactional
    public void sendReminder(Reminder reminder) {
        Vehicle vehicle = reminder.getVehicle();
        var client = vehicle.getClient();

        String message = String.format(
                "Здравейте, %s! Вашият автомобил %s %s (рег. № %s) е за предстоящо сервизно обслужване на %s. Очакваме ви!",
                client.getName(), vehicle.getMake(), vehicle.getModel(), vehicle.getPlateNumber(), reminder.getDueDate()
        );

        boolean sentSuccessfully = false;
        for (NotificationSender sender : notificationSenders) {
            if (sender.send(client, vehicle, message)) {
                reminder.setSentChannel(sender.getChannel());
                sentSuccessfully = true;
                break;
            }
        }

        reminder.setStatus(sentSuccessfully ? Reminder.ReminderStatus.SENT : Reminder.ReminderStatus.FAILED);
        reminder.setSentAt(LocalDateTime.now());
        reminderRepository.save(reminder);
    }

    // ---------- Данни за Dashboard ----------

    public DashboardResponse getDashboard(Long serviceCenterId) {
        List<Reminder> today = reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.PENDING)
                .stream().filter(r -> r.getDueDate().isEqual(LocalDate.now())).toList();

        List<Reminder> upcoming = reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.PENDING)
                .stream().filter(r -> r.getDueDate().isAfter(LocalDate.now())
                        && ChronoUnit.DAYS.between(LocalDate.now(), r.getDueDate()) <= 7).toList();

        List<Reminder> overdue = reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.OVERDUE);

        long sentCount = reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.SENT).size()
                + reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.OVERDUE).size();

        long respondedCount = reminderRepository.findByServiceCenterIdAndStatus(serviceCenterId, Reminder.ReminderStatus.SENT)
                .stream().filter(r -> Boolean.TRUE.equals(r.getResultedInVisit())).count();

        long returningClients = respondedCount; // опростено: брой напомняния довели до посещение

        return new DashboardResponse(
                today.stream().map(this::toSummary).collect(Collectors.toList()),
                upcoming.stream().map(this::toSummary).collect(Collectors.toList()),
                overdue.stream().map(this::toSummary).collect(Collectors.toList()),
                returningClients,
                sentCount,
                respondedCount
        );
    }

    private DashboardResponse.ReminderSummary toSummary(Reminder r) {
        Vehicle v = r.getVehicle();
        return new DashboardResponse.ReminderSummary(
                r.getId(),
                v.getClient().getName(),
                v.getClient().getPhone(),
                v.getPlateNumber(),
                v.getMake() + " " + v.getModel(),
                r.getDueDate().toString()
        );
    }
}
