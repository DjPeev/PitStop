package com.autoservice.dto;

import com.autoservice.entity.Client;
import java.time.LocalDateTime;

/** Само полетата, които API-то показва - никога самото entity. */
public record ClientResponse(Long id, String name, String phone, String email, LocalDateTime createdAt) {

    public static ClientResponse from(Client c) {
        return new ClientResponse(c.getId(), c.getName(), c.getPhone(), c.getEmail(), c.getCreatedAt());
    }
}
