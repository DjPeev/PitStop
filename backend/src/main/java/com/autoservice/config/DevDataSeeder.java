package com.autoservice.config;

import com.autoservice.entity.*;
import com.autoservice.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * Демо сервиз с тестови профили (owner, employee) и измислени данни. Само за локални проверки:
 * включва се с app.dev-data.enabled=true и app.dev-data.password в application-local.yml.
 * Изпълнява се веднъж - ако профилът "owner" вече съществува, не прави нищо.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.dev-data", name = "enabled", havingValue = "true")
public class DevDataSeeder implements CommandLineRunner {

    private final ServiceCenterRepository serviceCenterRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final VehicleRepository vehicleRepository;
    private final ServiceVisitRepository serviceVisitRepository;
    private final ReminderRepository reminderRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment env;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByEmail("owner")) {
            return;
        }
        String password = passwordEncoder.encode(env.getRequiredProperty("app.dev-data.password"));

        ServiceCenter center = serviceCenterRepository.save(ServiceCenter.builder()
                .name("Демо автосервиз")
                .address("ул. Примерна 1, София")
                .phone("0888 000 000")
                .email("demo@pitstop.local")
                .build());
        user(center, "owner", "Демо Собственик", User.Role.OWNER, password);
        user(center, "employee", "Демо Служител", User.Role.EMPLOYEE, password);

        LocalDate today = LocalDate.now();

        Vehicle golf = vehicle(center, client(center, "Иван Петров", "0888 000 101", "ivan@example.test"),
                "CA 1111 AA", "VW", "Golf", 128_000);
        Vehicle octavia = vehicle(center, client(center, "Мария Георгиева", "0888 000 102", "maria@example.test"),
                "PB 2222 BB", "Skoda", "Octavia", 86_500);
        Client georgi = client(center, "Георги Димитров", "0888 000 103", "georgi@example.test");
        Vehicle corolla = vehicle(center, georgi, "B 3333 CC", "Toyota", "Corolla", 54_200);
        Vehicle transit = vehicle(center, georgi, "B 4444 CC", "Ford", "Transit", 210_300);
        Vehicle clio = vehicle(center, client(center, "Елена Стоянова", "0888 000 104", null),
                "A 5555 EE", "Renault", "Clio", 97_800);

        visit(center, golf, today.minusMonths(12), "Смяна на масло и филтри", 113_000, today);
        visit(center, octavia, today.minusMonths(6), "Смяна на накладки", 81_000, today.plusDays(5));
        visit(center, corolla, today.minusMonths(11), "Годишен преглед", 40_100, today.plusDays(20));
        visit(center, transit, today.minusMonths(7), "Смяна на ангренажен ремък", 196_000, today.minusDays(10));
        visit(center, clio, today.minusDays(3), "Смяна на гуми", 97_800, today.plusMonths(6));

        reminder(center, golf, today, Reminder.ReminderStatus.PENDING, false);
        reminder(center, octavia, today.plusDays(5), Reminder.ReminderStatus.PENDING, false);
        reminder(center, corolla, today.plusDays(20), Reminder.ReminderStatus.PENDING, false);
        reminder(center, transit, today.minusDays(10), Reminder.ReminderStatus.OVERDUE, false);
        reminder(center, clio, today.minusDays(3), Reminder.ReminderStatus.SENT, true);

        log.warn("Създаден е демо сервиз с профили 'owner' и 'employee'. Само за локална употреба.");
    }

    private void user(ServiceCenter center, String username, String fullName, User.Role role, String hash) {
        userRepository.save(User.builder()
                .email(username).password(hash).fullName(fullName).role(role).serviceCenter(center).build());
    }

    private Client client(ServiceCenter center, String name, String phone, String email) {
        return clientRepository.save(Client.builder()
                .name(name).phone(phone).email(email).serviceCenter(center).build());
    }

    private Vehicle vehicle(ServiceCenter center, Client client, String plate, String make, String model, int km) {
        return vehicleRepository.save(Vehicle.builder()
                .plateNumber(plate).make(make).model(model).currentMileage(km)
                .client(client).serviceCenter(center).build());
    }

    private void visit(ServiceCenter center, Vehicle vehicle, LocalDate date, String description, int km,
                       LocalDate next) {
        serviceVisitRepository.save(ServiceVisit.builder()
                .visitDate(date).description(description).mileageAtVisit(km).nextServiceDate(next)
                .vehicle(vehicle).serviceCenter(center).build());
    }

    private void reminder(ServiceCenter center, Vehicle vehicle, LocalDate due, Reminder.ReminderStatus status,
                          boolean resultedInVisit) {
        reminderRepository.save(Reminder.builder()
                .dueDate(due).status(status).resultedInVisit(resultedInVisit)
                .sentChannel(status == Reminder.ReminderStatus.PENDING ? null : Reminder.Channel.EMAIL)
                .sentAt(status == Reminder.ReminderStatus.PENDING ? null : due.atTime(8, 0))
                .vehicle(vehicle).serviceCenter(center).build());
    }
}
