package com.jobpulse.controller;

import com.jobpulse.dto.UserResponse;
import com.jobpulse.service.AuthService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final AuthService authService;

    public MeController(AuthService authService) {

        this.authService = authService;
    }

    @GetMapping
    public UserResponse getCurrentUser(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = Long.valueOf(
                jwt.getSubject()
        );

        return authService.getCurrentUser(userId);
    }
}