package com.autoservice.controller;

import com.autoservice.dto.VehicleDto;
import com.autoservice.entity.Vehicle;
import com.autoservice.security.CustomUserDetails;
import com.autoservice.service.VehicleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    @GetMapping
    public List<Vehicle> list(@AuthenticationPrincipal CustomUserDetails user,
                               @RequestParam(required = false) Long clientId) {
        if (clientId != null) {
            return vehicleService.findByClient(clientId);
        }
        return vehicleService.findAll(user.getServiceCenterId());
    }

    @PostMapping
    public ResponseEntity<Vehicle> create(@AuthenticationPrincipal CustomUserDetails user,
                                           @Valid @RequestBody VehicleDto dto) {
        return ResponseEntity.ok(vehicleService.create(dto, user.getServiceCenterId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicle> update(@AuthenticationPrincipal CustomUserDetails user,
                                           @PathVariable Long id,
                                           @Valid @RequestBody VehicleDto dto) {
        return ResponseEntity.ok(vehicleService.update(id, dto, user.getServiceCenterId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal CustomUserDetails user, @PathVariable Long id) {
        vehicleService.delete(id, user.getServiceCenterId());
        return ResponseEntity.noContent().build();
    }
}
