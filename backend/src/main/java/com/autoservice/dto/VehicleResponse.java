package com.autoservice.dto;

import com.autoservice.entity.Vehicle;

public record VehicleResponse(Long id, String plateNumber, String make, String model, String vin,
                              Integer currentMileage, Integer estimatedYearlyMileage,
                              Long clientId, String clientName) {

    /** Извиквай вътре в транзакция - client е LAZY. */
    public static VehicleResponse from(Vehicle v) {
        return new VehicleResponse(v.getId(), v.getPlateNumber(), v.getMake(), v.getModel(), v.getVin(),
                v.getCurrentMileage(), v.getEstimatedYearlyMileage(),
                v.getClient().getId(), v.getClient().getName());
    }
}
