package com.autoservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VehicleDto {
    private Long id;

    @NotNull(message = "Клиентът е задължителен")
    private Long clientId;

    @NotBlank(message = "Регистрационният номер е задължителен")
    private String plateNumber;

    @NotBlank
    private String make;

    @NotBlank
    private String model;

    private String vin;
    private Integer currentMileage;
    private Integer estimatedYearlyMileage;
}
