package com.jobpulse.dto;

import java.math.BigDecimal;
import java.util.List;

public record MarketOverviewResponse(

        long totalJobs,

        long uniqueSkills,

        BigDecimal averageSalaryLpa,

        long salarySampleCount,

        List<CountItem> topSkills,

        List<CountItem> jobsByCity,

        List<CountItem> jobsByRole,

        List<CountItem> workModeDistribution

) {}