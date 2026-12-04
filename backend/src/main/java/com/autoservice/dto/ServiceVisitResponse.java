package com.autoservice.dto;

import com.autoservice.entity.ServiceVisit;
import java.time.LocalDate;

public record ServiceVisitResponse(Long id, LocalDate visitDate, String description, Integer mileageAtVisit,
                                   LocalDate nextServiceDate, Integer nextServiceMileage,
                                   Boolean triggeredByReminder, Long vehicleId, String plateNumber) {

    /** Извиквай вътре в транзакция - vehicle е LAZY. */
    public static ServiceVisitResponse from(ServiceVisit s) {
        return new ServiceVisitResponse(s.getId(), s.getVisitDate(), s.getDescription(), s.getMileageAtVisit(),
                s.getNextServiceDate(), s.getNextServiceMileage(), s.getTriggeredByReminder(),
                s.getVehicle().getId(), s.getVehicle().getPlateNumber());
    }
}
