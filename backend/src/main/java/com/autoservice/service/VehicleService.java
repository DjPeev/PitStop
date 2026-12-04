package com.autoservice.service;

import com.autoservice.dto.VehicleDto;
import com.autoservice.dto.VehicleResponse;
import com.autoservice.entity.Client;
import com.autoservice.entity.ServiceCenter;
import com.autoservice.entity.Vehicle;
import com.autoservice.repository.ClientRepository;
import com.autoservice.repository.ReminderRepository;
import com.autoservice.repository.ServiceVisitRepository;
import com.autoservice.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final ClientRepository clientRepository;
    private final ServiceVisitRepository serviceVisitRepository;
    private final ReminderRepository reminderRepository;

    @Transactional(readOnly = true)
    public List<VehicleResponse> findAll(Long serviceCenterId) {
        return vehicleRepository.findByServiceCenterId(serviceCenterId).stream().map(VehicleResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> findByClient(Long clientId, Long serviceCenterId) {
        return vehicleRepository.findByClientIdAndServiceCenterId(clientId, serviceCenterId)
                .stream().map(VehicleResponse::from).toList();
    }

    public VehicleResponse create(VehicleDto dto, Long serviceCenterId) {
        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new IllegalArgumentException("Клиентът не е намерен"));
        if (!client.getServiceCenter().getId().equals(serviceCenterId)) {
            throw new SecurityException("Нямате достъп до този клиент");
        }

        Vehicle vehicle = Vehicle.builder()
                .plateNumber(dto.getPlateNumber())
                .make(dto.getMake())
                .model(dto.getModel())
                .vin(dto.getVin())
                .currentMileage(dto.getCurrentMileage())
                .estimatedYearlyMileage(dto.getEstimatedYearlyMileage() != null ? dto.getEstimatedYearlyMileage() : 15000)
                .client(client)
                .serviceCenter(ServiceCenter.builder().id(serviceCenterId).build())
                .build();

        return VehicleResponse.from(vehicleRepository.save(vehicle));
    }

    public VehicleResponse update(Long id, VehicleDto dto, Long serviceCenterId) {
        Vehicle vehicle = getOwned(id, serviceCenterId);
        vehicle.setPlateNumber(dto.getPlateNumber());
        vehicle.setMake(dto.getMake());
        vehicle.setModel(dto.getModel());
        vehicle.setVin(dto.getVin());
        vehicle.setCurrentMileage(dto.getCurrentMileage());
        if (dto.getEstimatedYearlyMileage() != null) {
            vehicle.setEstimatedYearlyMileage(dto.getEstimatedYearlyMileage());
        }
        return VehicleResponse.from(vehicleRepository.save(vehicle));
    }

    public void delete(Long id, Long serviceCenterId) {
        deleteWithHistory(getOwned(id, serviceCenterId));
    }

    /** Трие автомобила заедно с напомнянията и посещенията му. Собствеността се проверява от извикващия. */
    void deleteWithHistory(Vehicle vehicle) {
        reminderRepository.deleteByVehicleId(vehicle.getId());
        serviceVisitRepository.deleteByVehicleId(vehicle.getId());
        vehicleRepository.delete(vehicle);
    }

    private Vehicle getOwned(Long id, Long serviceCenterId) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Автомобилът не е намерен"));
        if (!vehicle.getServiceCenter().getId().equals(serviceCenterId)) {
            throw new SecurityException("Нямате достъп до този автомобил");
        }
        return vehicle;
    }
}
