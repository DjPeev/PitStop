package com.autoservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Името на сервиза е задължително")
    private String serviceCenterName;

    private String address;
    private String phone;

    @Email(message = "Невалиден email")
    @NotBlank
    private String email;

    @NotBlank(message = "Паролата е задължителна")
    private String password;

    @NotBlank
    private String fullName;
}
