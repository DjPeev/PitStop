package com.autoservice.dto;

import com.autoservice.entity.User;

public record AdminUserResponse(Long id, String email, String fullName, String role) {

    public static AdminUserResponse from(User u) {
        return new AdminUserResponse(u.getId(), u.getEmail(), u.getFullName(), u.getRole().name());
    }
}
