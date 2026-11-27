package com.autoservice.repository;

import com.autoservice.entity.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findByServiceCenterIdAndStatus(Long serviceCenterId, Reminder.ReminderStatus status);
    List<Reminder> findByDueDateAndStatus(LocalDate dueDate, Reminder.ReminderStatus status);
    List<Reminder> findByServiceCenterIdAndDueDateBefore(Long serviceCenterId, LocalDate date);
    boolean existsByVehicleIdAndDueDateAndStatus(Long vehicleId, LocalDate dueDate, Reminder.ReminderStatus status);
}
