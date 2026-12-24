package com.jobpulse.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SaveJobRequest(

        @NotNull
        @Positive
        Long jobId

) {}