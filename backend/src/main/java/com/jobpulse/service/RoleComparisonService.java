package com.jobpulse.service;

import com.jobpulse.dto.MarketOverviewResponse;
import com.jobpulse.dto.RoleComparisonResponse;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RoleComparisonService {

    private final AnalyticsService analyticsService;

    public RoleComparisonService(
            AnalyticsService analyticsService) {

        this.analyticsService = analyticsService;
    }

    public RoleComparisonResponse compareRoles(
            String role1,
            String role2) {

        if (role1 == null || role1.isBlank()
                || role2 == null || role2.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both roles are required"
            );
        }

        String firstRole = role1.strip();
        String secondRole = role2.strip();

        if (firstRole.equalsIgnoreCase(secondRole)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select two different roles"
            );
        }

        MarketOverviewResponse overview1 =
                analyticsService.getOverview(firstRole);

        MarketOverviewResponse overview2 =
                analyticsService.getOverview(secondRole);

        return new RoleComparisonResponse(
                firstRole,
                overview1,
                secondRole,
                overview2
        );
    }
}