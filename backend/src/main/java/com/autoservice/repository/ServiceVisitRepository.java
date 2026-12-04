package com.autoservice.repository;

import com.autoservice.entity.ServiceVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceVisitRepository extends JpaRepository<ServiceVisit, Long> {
    List<ServiceVisit> findByVehicleIdAndServiceCenterIdOrderByVisitDateDesc(Long vehicleId, Long serviceCenterId);
    List<ServiceVisit> findByServiceCenterIdOrderByVisitDateDesc(Long serviceCenterId);
    void deleteByVehicleId(Long vehicleId);
}
