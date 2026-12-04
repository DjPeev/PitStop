package com.autoservice.dto;

import com.autoservice.entity.ServiceCenter;
import java.time.LocalDateTime;

/** Какво вижда администраторът за един сервиз - без потребители и пароли. */
public record AdminServiceCenterResponse(Long id, String name, String address, String phone, String email,
                                         LocalDateTime createdAt) {

    public static AdminServiceCenterResponse from(ServiceCenter s) {
        return new AdminServiceCenterResponse(s.getId(), s.getName(), s.getAddress(), s.getPhone(),
                s.getEmail(), s.getCreatedAt());
    }
}
