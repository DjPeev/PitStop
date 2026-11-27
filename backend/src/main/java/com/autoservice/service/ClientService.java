package com.autoservice.service;

import com.autoservice.dto.ClientDto;
import com.autoservice.entity.Client;
import com.autoservice.entity.ServiceCenter;
import com.autoservice.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;

    public List<Client> findAll(Long serviceCenterId) {
        return clientRepository.findByServiceCenterId(serviceCenterId);
    }

    public List<Client> search(Long serviceCenterId, String query) {
        return clientRepository.findByServiceCenterIdAndNameContainingIgnoreCase(serviceCenterId, query);
    }

    public Client create(ClientDto dto, Long serviceCenterId) {
        Client client = Client.builder()
                .name(dto.getName())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .serviceCenter(ServiceCenter.builder().id(serviceCenterId).build())
                .build();
        return clientRepository.save(client);
    }

    public Client update(Long id, ClientDto dto, Long serviceCenterId) {
        Client client = getOwned(id, serviceCenterId);
        client.setName(dto.getName());
        client.setPhone(dto.getPhone());
        client.setEmail(dto.getEmail());
        return clientRepository.save(client);
    }

    public void delete(Long id, Long serviceCenterId) {
        Client client = getOwned(id, serviceCenterId);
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
