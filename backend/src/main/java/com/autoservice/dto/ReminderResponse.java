package com.autoservice.dto;

import com.autoservice.entity.Reminder;
import java.time.LocalDate;

public record ReminderResponse(Long id, LocalDate dueDate, String status, String sentChannel,
                               Boolean resultedInVisit, String plateNumber) {

    /** Извиквай вътре в транзакция - vehicle е LAZY. */
    public static ReminderResponse from(Reminder r) {
        return new ReminderResponse(r.getId(), r.getDueDate(), r.getStatus().name(),
                r.getSentChannel() == null ? null : r.getSentChannel().name(),
                r.getResultedInVisit(), r.getVehicle().getPlateNumber());
    }
}
