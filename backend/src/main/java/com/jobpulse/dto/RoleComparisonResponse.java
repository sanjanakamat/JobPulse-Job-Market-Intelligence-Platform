package com.jobpulse.dto;

public record RoleComparisonResponse(

        String role1,
        MarketOverviewResponse overview1,

        String role2,
        MarketOverviewResponse overview2

) {}