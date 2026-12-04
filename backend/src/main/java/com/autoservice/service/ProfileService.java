package com.autoservice.service;

import com.autoservice.dto.MeResponse;
import com.autoservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public MeResponse me(Long userId) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Потребителят не е намерен"));
        return new MeResponse(user.getEmail(), user.getFullName(), user.getRole().name(),
                user.getServiceCenter().getName());
    }
}
