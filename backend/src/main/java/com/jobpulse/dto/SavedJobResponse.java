package com.jobpulse.dto;

import java.time.OffsetDateTime;

public record SavedJobResponse(

        Long id,
        Long jobId,
        String jobTitle,
        String company,
        String city,
        String workMode,
        String jobUrl,
        String status,
        String notes,
        OffsetDateTime updatedAt

) {}