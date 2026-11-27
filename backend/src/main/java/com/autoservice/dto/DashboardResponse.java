package com.autoservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class DashboardResponse {
    private List<ReminderSummary> todayReminders;
    private List<ReminderSummary> upcomingReminders; // следващите 7 дни
    private List<ReminderSummary> overdueReminders;
    private long returningClientsCount;
    private long totalRemindersSent;
    private long totalRemindersResponded;

    @Data
    @AllArgsConstructor
    public static class ReminderSummary {
        private Long reminderId;
        private String clientName;
        private String clientPhone;
        private String plateNumber;
        private String makeModel;
        private String dueDate;
    }
}
