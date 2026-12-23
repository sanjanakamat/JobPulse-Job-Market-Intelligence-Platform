package com.jobpulse.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record UserProfileRequest(

    @NotBlank(message = "Target role is required")
    @Size(max = 100)
    String targetRole,

    @NotNull(message = "Skills list is required")
    @Size(max = 100)
    List<@NotBlank @Size(max = 100) String> skills

) {}