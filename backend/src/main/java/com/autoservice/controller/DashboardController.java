package com.autoservice.controller;

import com.autoservice.dto.DashboardResponse;
import com.autoservice.security.CustomUserDetails;
import com.autoservice.service.ReminderService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ReminderService reminderService;

    @GetMapping
    public DashboardResponse getDashboard(@AuthenticationPrincipal CustomUserDetails user) {
        return reminderService.getDashboard(user.getServiceCenterId());
    }
}
