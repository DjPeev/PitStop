package com.autoservice.service;

import com.autoservice.dto.VehicleDto;
import com.autoservice.entity.Client;
import com.autoservice.entity.ServiceCenter;
import com.autoservice.entity.Vehicle;
import com.autoservice.repository.ClientRepository;
import com.autoservice.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final ClientRepository clientRepository;

    public List<Vehicle> findAll(Long serviceCenterId) {
        return vehicleRepository.findByServiceCenterId(serviceCenterId);
    }

    public List<Vehicle> findByClient(Long clientId) {
        return vehicleRepository.findByClientId(clientId);
    }

    public Vehicle create(VehicleDto dto, Long serviceCenterId) {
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

        return vehicleRepository.save(vehicle);
    }

    public Vehicle update(Long id, VehicleDto dto, Long serviceCenterId) {
        Vehicle vehicle = getOwned(id, serviceCenterId);
        vehicle.setPlateNumber(dto.getPlateNumber());
        vehicle.setMake(dto.getMake());
        vehicle.setModel(dto.getModel());
        vehicle.setVin(dto.getVin());
        vehicle.setCurrentMileage(dto.getCurrentMileage());
        if (dto.getEstimatedYearlyMileage() != null) {
            vehicle.setEstimatedYearlyMileage(dto.getEstimatedYearlyMileage());
        }
        return vehicleRepository.save(vehicle);
    }

    public void delete(Long id, Long serviceCenterId) {
        vehicleRepository.delete(getOwned(id, serviceCenterId));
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
