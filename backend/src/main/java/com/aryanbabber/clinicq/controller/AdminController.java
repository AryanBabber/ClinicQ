package com.aryanbabber.clinicq.controller;

import com.aryanbabber.clinicq.dto.CreateStaffRequest;
import com.aryanbabber.clinicq.model.User;
import com.aryanbabber.clinicq.service.AdminUserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminUserService adminUserService;

    public AdminController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @PostMapping("/users")
    public ResponseEntity<String> createStaffUser(@Valid @RequestBody CreateStaffRequest request) {
        User user = adminUserService.createStaffUser(
                request.getName(),
                request.getEmail(),
                request.getPassword(),
                request.getRole(),
                request.getSpecialization(),
                request.getConsultationDurationMinutes()
        );

        return ResponseEntity.ok("Created user: " + user.getEmail() + " with role " + user.getRole());
    }
}