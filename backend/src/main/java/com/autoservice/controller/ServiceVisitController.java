package com.autoservice.controller;

import com.autoservice.dto.ServiceVisitDto;
import com.autoservice.dto.ServiceVisitResponse;
import com.autoservice.security.CustomUserDetails;
import com.autoservice.service.ServiceVisitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-visits")
@RequiredArgsConstructor
public class ServiceVisitController {

    private final ServiceVisitService serviceVisitService;

    @GetMapping
    public List<ServiceVisitResponse> list(@AuthenticationPrincipal CustomUserDetails user,
                                    @RequestParam(required = false) Long vehicleId) {
        if (vehicleId != null) {
            return serviceVisitService.findByVehicle(vehicleId, user.getServiceCenterId());
        }
        return serviceVisitService.findAll(user.getServiceCenterId());
    }

    @PostMapping
    public ResponseEntity<ServiceVisitResponse> create(@AuthenticationPrincipal CustomUserDetails user,
                                                @Valid @RequestBody ServiceVisitDto dto) {
        return ResponseEntity.ok(serviceVisitService.create(dto, user.getServiceCenterId()));
    }
}
