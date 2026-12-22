package com.jobpulse.service;

import com.jobpulse.dto.MarketOverviewResponse;
import com.jobpulse.dto.SalaryStats;
import com.jobpulse.repository.AnalyticsRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;
import org.springframework.cache.annotation.Cacheable;

@Service
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;

    public AnalyticsService(
            AnalyticsRepository analyticsRepository) {

        this.analyticsRepository = analyticsRepository;
    }

    @Cacheable(
    cacheNames = "overview",
    key = "'role:' + (#p0 == null ? '' : #p0.strip().toLowerCase(T(java.util.Locale).ROOT))"
)

    @Transactional(readOnly = true)
    public MarketOverviewResponse getOverview(String role) {

        String normalizedRole = role == null
                ? ""
                : role.strip().toLowerCase(Locale.ROOT);

        SalaryStats salaryStats =
                analyticsRepository.findSalaryStats(normalizedRole);

        BigDecimal averageSalary = null;

        if (salaryStats.sampleCount() > 0) {

            double midpoint =
                    (salaryStats.avgMin()
                            + salaryStats.avgMax()) / 2.0;

            averageSalary = BigDecimal.valueOf(midpoint)
                    .setScale(2, RoundingMode.HALF_UP);
        }

        return new MarketOverviewResponse(

                analyticsRepository.countActiveJobs(
                        normalizedRole),

                analyticsRepository.countUniqueSkills(
                        normalizedRole),

                averageSalary,

                salaryStats.sampleCount(),

                analyticsRepository.findTopSkills(
                        normalizedRole,
                        PageRequest.of(0, 10)),

                analyticsRepository.findJobsByCity(
                        normalizedRole),

                analyticsRepository.findJobsByRole(
                        normalizedRole),

                analyticsRepository.findWorkModeDistribution(
                        normalizedRole)
        );
    }
}