package com.jobpulse.dto;

import jakarta.validation.constraints.Pattern;

public record UpdateSavedJobRequest(

        @Pattern(regexp = "Saved|Applied|Interviewing")
        String status,

        String notes

) {}