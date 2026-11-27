package com.autoservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClientDto {
    private Long id;

    @NotBlank(message = "Името е задължително")
    private String name;

    @NotBlank(message = "Телефонът е задължителен")
    private String phone;

    private String email;
}
