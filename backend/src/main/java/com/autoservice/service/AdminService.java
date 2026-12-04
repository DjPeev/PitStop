package com.autoservice.service;

import com.autoservice.dto.*;
import com.autoservice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Четене на данните на всички сервизи. Достъпно само през /api/admin/** (роля ADMIN). */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final ServiceCenterRepository serviceCenterRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final VehicleRepository vehicleRepository;
    private final ServiceVisitRepository serviceVisitRepository;
    private final ReminderRepository reminderRepository;

    public List<AdminServiceCenterResponse> serviceCenters() {
        return serviceCenterRepository.findAll(Sort.by("id")).stream()
                .map(AdminServiceCenterResponse::from).toList();
    }

    public AdminServiceCenterDetails details(Long id) {
        var center = serviceCenterRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Сервизът не е намерен"));
        return new AdminServiceCenterDetails(
                AdminServiceCenterResponse.from(center),
                userRepository.findByServiceCenterId(id).stream().map(AdminUserResponse::from).toList(),
                clientRepository.findByServiceCenterId(id).stream().map(ClientResponse::from).toList(),
                vehicleRepository.findByServiceCenterId(id).stream().map(VehicleResponse::from).toList(),
                serviceVisitRepository.findByServiceCenterIdOrderByVisitDateDesc(id)
                        .stream().map(ServiceVisitResponse::from).toList(),
                reminderRepository.findByServiceCenterIdOrderByDueDateAsc(id)
                        .stream().map(ReminderResponse::from).toList());
    }
}
