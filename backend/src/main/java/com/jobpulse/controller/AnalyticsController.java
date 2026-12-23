package com.jobpulse.controller;

import com.jobpulse.dto.MarketOverviewResponse;
import com.jobpulse.service.AnalyticsService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(
            AnalyticsService analyticsService) {

        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public MarketOverviewResponse getOverview(

            @RequestParam(required = false)
            String role) {

        return analyticsService.getOverview(role);
    }
}