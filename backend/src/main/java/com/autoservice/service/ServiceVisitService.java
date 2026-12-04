package com.autoservice.service;

import com.autoservice.dto.ServiceVisitDto;
import com.autoservice.dto.ServiceVisitResponse;
import com.autoservice.entity.*;
import com.autoservice.repository.ReminderRepository;
import com.autoservice.repository.ServiceVisitRepository;
import com.autoservice.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceVisitService {

    private final ServiceVisitRepository serviceVisitRepository;
    private final VehicleRepository vehicleRepository;
    private final ReminderRepository reminderRepository;

    @Transactional(readOnly = true)
    public List<ServiceVisitResponse> findByVehicle(Long vehicleId, Long serviceCenterId) {
        return serviceVisitRepository.findByVehicleIdAndServiceCenterIdOrderByVisitDateDesc(vehicleId, serviceCenterId)
                .stream().map(ServiceVisitResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceVisitResponse> findAll(Long serviceCenterId) {
        return serviceVisitRepository.findByServiceCenterIdOrderByVisitDateDesc(serviceCenterId)
                .stream().map(ServiceVisitResponse::from).toList();
    }

    @Transactional
    public ServiceVisitResponse create(ServiceVisitDto dto, Long serviceCenterId) {
        Vehicle vehicle = vehicleRepository.findById(dto.getVehicleId())
                .orElseThrow(() -> new IllegalArgumentException("Автомобилът не е намерен"));
        if (!vehicle.getServiceCenter().getId().equals(serviceCenterId)) {
            throw new SecurityException("Нямате достъп до този автомобил");
        }

        // проверка дали това посещение е резултат от активно напомняне (за статистика "върнали се клиенти")
        List<Reminder> answered = reminderRepository
                .findByVehicleIdAndStatusIn(vehicle.getId(),
                        List.of(Reminder.ReminderStatus.SENT, Reminder.ReminderStatus.OVERDUE))
                .stream()
                .filter(r -> !Boolean.TRUE.equals(r.getResultedInVisit()))
                .toList();
        answered.forEach(r -> r.setResultedInVisit(true));
        reminderRepository.saveAll(answered);
        boolean triggeredByReminder = !answered.isEmpty();

        ServiceVisit visit = ServiceVisit.builder()
                .visitDate(dto.getVisitDate())
                .description(dto.getDescription())
                .mileageAtVisit(dto.getMileageAtVisit())
                .nextServiceDate(dto.getNextServiceDate())
                .nextServiceMileage(dto.getNextServiceMileage())
                .triggeredByReminder(triggeredByReminder)
                .vehicle(vehicle)
                .serviceCenter(ServiceCenter.builder().id(serviceCenterId).build())
                .build();

        serviceVisitRepository.save(visit);

        // обновяваме текущия пробег на автомобила, ако е подаден по-голям
        if (dto.getMileageAtVisit() != null &&
                (vehicle.getCurrentMileage() == null || dto.getMileageAtVisit() > vehicle.getCurrentMileage())) {
            vehicle.setCurrentMileage(dto.getMileageAtVisit());
            vehicleRepository.save(vehicle);
        }

        // създаваме ново PENDING напомняне за следващото обслужване, ако е зададена дата
        if (dto.getNextServiceDate() != null) {
            boolean exists = reminderRepository.existsByVehicleIdAndDueDateAndStatus(
                    vehicle.getId(), dto.getNextServiceDate(), Reminder.ReminderStatus.PENDING);
            if (!exists) {
                Reminder reminder = Reminder.builder()
                        .dueDate(dto.getNextServiceDate())
                        .status(Reminder.ReminderStatus.PENDING)
                        .vehicle(vehicle)
                        .serviceCenter(vehicle.getServiceCenter())
                        .build();
                reminderRepository.save(reminder);
            }
        }

        return ServiceVisitResponse.from(visit);
    }
}
