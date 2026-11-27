package com.autoservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reminders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Reminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReminderStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "sent_channel")
    private Channel sentChannel;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    @Column(name = "resulted_in_visit")
    @Builder.Default
    private Boolean resultedInVisit = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_center_id", nullable = false)
    private ServiceCenter serviceCenter;

    public enum ReminderStatus {
        PENDING, SENT, FAILED, OVERDUE
    }

    public enum Channel {
        EMAIL, SMS, VIBER
    }
}
