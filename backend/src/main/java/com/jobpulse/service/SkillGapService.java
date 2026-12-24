package com.jobpulse.service;

import com.jobpulse.dto.CountItem;
import com.jobpulse.dto.SkillGapResponse;
import com.jobpulse.dto.UserProfileResponse;
import com.jobpulse.repository.AnalyticsRepository;
import com.jobpulse.util.SkillNormalizer;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class SkillGapService {

    private static final int TOP_SKILLS_LIMIT = 10;

    private final UserProfileService profileService;
    private final AnalyticsRepository analyticsRepository;

    public SkillGapService(
            UserProfileService profileService,
            AnalyticsRepository analyticsRepository) {

        this.profileService = profileService;
        this.analyticsRepository = analyticsRepository;
    }

    @Transactional(readOnly = true)
    public SkillGapResponse getSkillGap(Long userId) {

        UserProfileResponse profile =
                profileService.getProfile(userId);

        if (profile.targetRole() == null
                || profile.targetRole().isBlank()) {

            return new SkillGapResponse(
                    null,
                    0,
                    0,
                    0,
                    0,
                    null,
                    List.of(),
                    List.of()
            );
        }

        String role = profile.targetRole()
                .strip()
                .toLowerCase(Locale.ROOT);

        long totalJobs =
                analyticsRepository.countActiveJobs(role);

        List<CountItem> marketSkills =
                analyticsRepository.findTopSkills(
                        role,
                        PageRequest.of(0, TOP_SKILLS_LIMIT)
                );

        Set<String> userSkills = new HashSet<>();

        for (String skill : profile.skills()) {

            userSkills.add(
                    SkillNormalizer.normalize(skill)
            );
        }

        List<CountItem> matchedSkills = new ArrayList<>();
        List<CountItem> missingSkills = new ArrayList<>();

        for (CountItem marketSkill : marketSkills) {

            if (userSkills.contains(
                    SkillNormalizer.normalize(marketSkill.label()))) {

                matchedSkills.add(marketSkill);

            } else {

                missingSkills.add(marketSkill);
            }
        }

        int evaluatedSkills = marketSkills.size();
        int matchedCount = matchedSkills.size();
        int missingCount = missingSkills.size();

        Double coveragePercentage =
                evaluatedSkills == 0
                        ? null
                        : Math.round(
                            matchedCount * 1000.0
                            / evaluatedSkills
                          ) / 10.0;

        return new SkillGapResponse(
                profile.targetRole(),
                totalJobs,
                evaluatedSkills,
                matchedCount,
                missingCount,
                coveragePercentage,
                matchedSkills,
                missingSkills
        );
    }
}