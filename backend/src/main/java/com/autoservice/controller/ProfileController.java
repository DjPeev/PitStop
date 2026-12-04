package com.autoservice.controller;

import com.autoservice.dto.MeResponse;
import com.autoservice.security.CustomUserDetails;
import com.autoservice.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping("/api/me")
    public MeResponse me(@AuthenticationPrincipal CustomUserDetails user) {
        return profileService.me(user.getUserId());
    }
}
