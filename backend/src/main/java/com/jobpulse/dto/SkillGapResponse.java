package com.jobpulse.dto;

import java.util.List;

public record SkillGapResponse(

        String targetRole,
        long totalJobs,
        int evaluatedSkills,
        int matchedCount,
        int missingCount,
        Double coveragePercentage,
        List<CountItem> matchedSkills,
        List<CountItem> missingSkills

) {}