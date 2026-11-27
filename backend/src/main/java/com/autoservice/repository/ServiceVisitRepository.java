package com.autoservice.repository;

import com.autoservice.entity.ServiceVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceVisitRepository extends JpaRepository<ServiceVisit, Long> {
    List<ServiceVisit> findByVehicleIdOrderByVisitDateDesc(Long vehicleId);
    List<ServiceVisit> findByServiceCenterIdOrderByVisitDateDesc(Long serviceCenterId);
}
