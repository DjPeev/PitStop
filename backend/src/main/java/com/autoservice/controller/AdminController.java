package com.autoservice.controller;

import com.autoservice.dto.AdminServiceCenterDetails;
import com.autoservice.dto.AdminServiceCenterResponse;
import com.autoservice.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Достъпът до /api/admin/** е ограничен до роля ADMIN в SecurityConfig. Само четене. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/service-centers")
    public List<AdminServiceCenterResponse> serviceCenters() {
        return adminService.serviceCenters();
    }

    @GetMapping("/service-centers/{id}")
    public AdminServiceCenterDetails details(@PathVariable Long id) {
        return adminService.details(id);
    }
}
