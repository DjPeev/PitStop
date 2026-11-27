package com.autoservice.repository;

import com.autoservice.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClientRepository extends JpaRepository<Client, Long> {
    List<Client> findByServiceCenterId(Long serviceCenterId);
    List<Client> findByServiceCenterIdAndNameContainingIgnoreCase(Long serviceCenterId, String name);
}
