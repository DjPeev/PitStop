package com.autoservice;

import com.autoservice.entity.User;
import com.autoservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.scheduling.annotation.EnableScheduling;


@SpringBootApplication
@EnableScheduling
public class AutoServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AutoServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner initAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            boolean adminExists = userRepository.findAll().stream()
                    .anyMatch(user -> "admin".equals(user.getEmail()));
            if (!adminExists) {
                User admin = new User();
                admin.setEmail("admin");
                admin.setPassword(passwordEncoder.encode("1234"));
                admin.setRole(User.Role.ROLE_ADMIN);
                userRepository.save(admin);
            }
        };
    }
}