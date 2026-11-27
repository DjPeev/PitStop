package com.autoservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vehicles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "plate_number", nullable = false)
    private String plateNumber;

    @Column(nullable = false)
    private String make; // марка

    @Column(nullable = false)
    private String model;

    private String vin;

    @Column(name = "current_mileage")
    private Integer currentMileage;

    /** Очакван годишен пробег - използва се за прогноза кога колата ще стигне km за смяна. */
    @Column(name = "estimated_yearly_mileage")
    @Builder.Default
    private Integer estimatedYearlyMileage = 15000;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_center_id", nullable = false)
    private ServiceCenter serviceCenter;
}
