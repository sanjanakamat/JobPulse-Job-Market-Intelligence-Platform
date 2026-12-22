package com.jobpulse.dto;

public record IngestionResult(
        int total,
        int inserted,
        int updated
) {}