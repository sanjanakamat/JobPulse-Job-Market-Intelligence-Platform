package com.jobpulse.dto;

public record SalaryStats(
        Long sampleCount,
        Double avgMin,
        Double avgMax
) {}