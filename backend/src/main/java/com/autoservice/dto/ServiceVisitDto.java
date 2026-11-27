package com.autoservice.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ServiceVisitDto {
    private Long id;

    @NotNull(message = "Автомобилът е задължителен")
    private Long vehicleId;

    @NotNull(message = "Датата е задължителна")
    private LocalDate visitDate;

    private String description;
    private Integer mileageAtVisit;
    private LocalDate nextServiceDate;
    private Integer nextServiceMileage;
}
