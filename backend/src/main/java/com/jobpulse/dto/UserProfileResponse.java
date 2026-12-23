package com.jobpulse.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record UserProfileResponse(
    String targetRole,
    List<String> skills,
    OffsetDateTime updatedAt
) {}