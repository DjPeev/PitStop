package com.autoservice.repository;

import com.autoservice.entity.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findByServiceCenterIdAndStatus(Long serviceCenterId, Reminder.ReminderStatus status);
    List<Reminder> findByStatusAndDueDateLessThanEqual(Reminder.ReminderStatus status, LocalDate date);
    List<Reminder> findByStatusAndDueDateBefore(Reminder.ReminderStatus status, LocalDate date);
    List<Reminder> findByVehicleIdAndStatusIn(Long vehicleId, Collection<Reminder.ReminderStatus> statuses);
    boolean existsByVehicleIdAndDueDateAndStatus(Long vehicleId, LocalDate dueDate, Reminder.ReminderStatus status);
    List<Reminder> findByServiceCenterIdOrderByDueDateAsc(Long serviceCenterId);
    void deleteByVehicleId(Long vehicleId);
}
