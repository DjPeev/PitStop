package com.autoservice.config;

import com.autoservice.entity.ServiceCenter;
import com.autoservice.entity.User;
import com.autoservice.repository.ServiceCenterRepository;
import com.autoservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Тестов администратор само за локални проверки. Включва се единствено когато са зададени
 * app.dev-admin.username и app.dev-admin.password (в application-local.yml, който не е в git).
 * Никога не задавай тези настройки на сървър.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.dev-admin", name = {"username", "password"})
public class DevAdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment env;

    @Override
    @Transactional
    public void run(String... args) {
        String username = env.getRequiredProperty("app.dev-admin.username");
        if (userRepository.existsByEmail(username)) {
            return;
        }
        ServiceCenter center = serviceCenterRepository.save(ServiceCenter.builder()
                .name("Тестов сервиз (admin)")
                .email(username + "@pitstop.local")
                .build());
        userRepository.save(User.builder()
                .email(username)
                .password(passwordEncoder.encode(env.getRequiredProperty("app.dev-admin.password")))
                .fullName("Администратор")
                .role(User.Role.ADMIN)
                .serviceCenter(center)
                .build());
        log.warn("Създаден е тестов администратор '{}'. Само за локална употреба.", username);
    }
}
