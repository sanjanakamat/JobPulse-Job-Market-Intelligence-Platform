package com.jobpulse.controller;

import com.jobpulse.dto.SaveJobRequest;
import com.jobpulse.dto.SavedJobResponse;
import com.jobpulse.dto.UpdateSavedJobRequest;
import com.jobpulse.service.SavedJobService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/me/saved-jobs")
public class SavedJobController {

    private final SavedJobService savedJobService;

    public SavedJobController(
            SavedJobService savedJobService) {

        this.savedJobService = savedJobService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedJobResponse saveJob(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody SaveJobRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return savedJobService.saveJob(userId, request);
    }

    @GetMapping
    public List<SavedJobResponse> getSavedJobs(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = Long.valueOf(jwt.getSubject());

        return savedJobService.getSavedJobs(userId);
    }

    @PatchMapping("/{id}")
    public SavedJobResponse updateSavedJob(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpdateSavedJobRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return savedJobService.updateSavedJob(
                userId, id, request
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSavedJob(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {

        Long userId = Long.valueOf(jwt.getSubject());

        savedJobService.deleteSavedJob(userId, id);
    }
}