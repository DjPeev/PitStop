package com.autoservice.controller;

import com.autoservice.dto.ClientDto;
import com.autoservice.dto.ClientResponse;
import com.autoservice.security.CustomUserDetails;
import com.autoservice.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    public List<ClientResponse> list(@AuthenticationPrincipal CustomUserDetails user,
                              @RequestParam(required = false) String query) {
        if (query != null && !query.isBlank()) {
            return clientService.search(user.getServiceCenterId(), query);
        }
        return clientService.findAll(user.getServiceCenterId());
    }

    @PostMapping
    public ResponseEntity<ClientResponse> create(@AuthenticationPrincipal CustomUserDetails user,
                                          @Valid @RequestBody ClientDto dto) {
        return ResponseEntity.ok(clientService.create(dto, user.getServiceCenterId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientResponse> update(@AuthenticationPrincipal CustomUserDetails user,
                                          @PathVariable Long id,
                                          @Valid @RequestBody ClientDto dto) {
        return ResponseEntity.ok(clientService.update(id, dto, user.getServiceCenterId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal CustomUserDetails user, @PathVariable Long id) {
        clientService.delete(id, user.getServiceCenterId());
        return ResponseEntity.noContent().build();
    }
}
