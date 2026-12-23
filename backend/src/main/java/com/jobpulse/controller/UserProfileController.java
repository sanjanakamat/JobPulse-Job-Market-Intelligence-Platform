package com.jobpulse.controller;

import com.jobpulse.dto.UserProfileRequest;
import com.jobpulse.dto.UserProfileResponse;
import com.jobpulse.service.UserProfileService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me/profile")
public class UserProfileController {

    private final UserProfileService profileService;

    public UserProfileController(
            UserProfileService profileService) {

        this.profileService = profileService;
    }

    @GetMapping
    public UserProfileResponse getProfile(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = Long.valueOf(jwt.getSubject());

        return profileService.getProfile(userId);
    }

    @PutMapping
    public UserProfileResponse updateProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UserProfileRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return profileService.updateProfile(
                userId,
                request
        );
    }
}