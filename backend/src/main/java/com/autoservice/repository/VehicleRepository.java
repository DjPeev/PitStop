package com.autoservice.repository;

import com.autoservice.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByServiceCenterId(Long serviceCenterId);
    List<Vehicle> findByClientIdAndServiceCenterId(Long clientId, Long serviceCenterId);
}
