package com.autoservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
    @Size(min = 8, max = 72, message = "Паролата трябва да е между 8 и 72 символа")
    private String password;

    @NotBlank
    private String fullName;
}
