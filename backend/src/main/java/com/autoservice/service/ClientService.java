package com.autoservice.service;

import com.autoservice.dto.ClientDto;
import com.autoservice.dto.ClientResponse;
import com.autoservice.entity.Client;
import com.autoservice.entity.ServiceCenter;
import com.autoservice.repository.ClientRepository;
import com.autoservice.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;
    private final VehicleRepository vehicleRepository;
    private final VehicleService vehicleService;

    @Transactional(readOnly = true)
    public List<ClientResponse> findAll(Long serviceCenterId) {
        return clientRepository.findByServiceCenterId(serviceCenterId).stream().map(ClientResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> search(Long serviceCenterId, String query) {
        return clientRepository.findByServiceCenterIdAndNameContainingIgnoreCase(serviceCenterId, query)
                .stream().map(ClientResponse::from).toList();
    }

    public ClientResponse create(ClientDto dto, Long serviceCenterId) {
        Client client = Client.builder()
                .name(dto.getName())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .serviceCenter(ServiceCenter.builder().id(serviceCenterId).build())
                .build();
        return ClientResponse.from(clientRepository.save(client));
    }

    public ClientResponse update(Long id, ClientDto dto, Long serviceCenterId) {
        Client client = getOwned(id, serviceCenterId);
        client.setName(dto.getName());
        client.setPhone(dto.getPhone());
        client.setEmail(dto.getEmail());
        return ClientResponse.from(clientRepository.save(client));
    }

    public void delete(Long id, Long serviceCenterId) {
        Client client = getOwned(id, serviceCenterId);
        vehicleRepository.findByClientIdAndServiceCenterId(id, serviceCenterId)
                .forEach(vehicleService::deleteWithHistory);
        clientRepository.delete(client);
    }

    private Client getOwned(Long id, Long serviceCenterId) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Клиентът не е намерен"));
        if (!client.getServiceCenter().getId().equals(serviceCenterId)) {
            throw new SecurityException("Нямате достъп до този клиент");
        }
        return client;
    }
}
