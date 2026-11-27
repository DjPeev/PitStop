package com.autoservice.repository;

import com.autoservice.entity.ServiceCenter;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ServiceCenterRepository extends JpaRepository<ServiceCenter, Long> {
    Optional<ServiceCenter> findByEmail(String email);
    boolean existsByEmail(String email);
}
