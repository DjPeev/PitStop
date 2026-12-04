package com.autoservice.service;

import com.autoservice.config.JwtUtil;
import com.autoservice.dto.AuthResponse;
import com.autoservice.dto.LoginRequest;
import com.autoservice.dto.RegisterRequest;
import com.autoservice.entity.ServiceCenter;
import com.autoservice.entity.User;
import com.autoservice.repository.ServiceCenterRepository;
import com.autoservice.repository.UserRepository;
import com.autoservice.security.LoginAttemptService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final ServiceCenterRepository serviceCenterRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final LoginAttemptService loginAttempts;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (serviceCenterRepository.existsByEmail(request.getEmail()) || userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Вече съществува акаунт с този email");
        }

        ServiceCenter serviceCenter = ServiceCenter.builder()
                .name(request.getServiceCenterName())
                .address(request.getAddress())
                .phone(request.getPhone())
                .email(request.getEmail())
                .build();
        serviceCenter = serviceCenterRepository.save(serviceCenter);

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(User.Role.OWNER)
                .serviceCenter(serviceCenter)
                .build();
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getFullName(), serviceCenter.getName());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request, String clientIp) {
        String attemptKey = request.getEmail().toLowerCase(Locale.ROOT) + "|" + clientIp;
        loginAttempts.assertAllowed(attemptKey);
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        } catch (AuthenticationException e) {
            loginAttempts.recordFailure(attemptKey);
            throw e;
        }
        loginAttempts.reset(attemptKey);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Невалидни данни за вход"));

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getFullName(), user.getServiceCenter().getName());
    }
}
