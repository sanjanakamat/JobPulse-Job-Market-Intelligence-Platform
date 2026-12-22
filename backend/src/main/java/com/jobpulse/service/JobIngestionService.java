package com.jobpulse.service;

import com.jobpulse.dto.RawJobDto;
import com.jobpulse.dto.IngestionResult;
import com.jobpulse.entity.Job;
import com.jobpulse.entity.Skill;
import com.jobpulse.repository.JobRepository;
import com.jobpulse.repository.SkillRepository;
import org.springframework.cache.annotation.CacheEvict;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import java.util.Locale;

@Service
public class JobIngestionService {

    private final JobRepository jobRepository;
    private final SkillRepository skillRepository;

    public JobIngestionService(
            JobRepository jobRepository,
            SkillRepository skillRepository) {

        this.jobRepository = jobRepository;
        this.skillRepository = skillRepository;
    }


    @CacheEvict(
    cacheNames = "overview",
    allEntries = true
)
    @Transactional
    public IngestionResult ingest(List<RawJobDto> rawJobs) {

        int inserted = 0;
        int updated = 0;

        for (RawJobDto raw : rawJobs) {

            validate(raw);

            Job job = jobRepository
                    .findByJobUrl(raw.jobUrl().strip())
                    .orElseGet(Job::new);

            boolean isNew = job.getId() == null;

            job.setJobTitle(raw.jobTitle().strip());
            job.setRoleCategory(raw.roleCategory());
            job.setCompany(raw.company());
            job.setRawLocation(raw.rawLocation());
            job.setCity(raw.city());
            job.setWorkMode(raw.workMode());
            job.setExpMin(raw.expMin());
            job.setExpMax(raw.expMax());
            job.setSalMinLpa(raw.salMinLpa());
            job.setSalMaxLpa(raw.salMaxLpa());
            job.setSource(raw.source().strip());
            job.setJobUrl(raw.jobUrl().strip());
            job.setLastSeenAt(OffsetDateTime.now());
            job.setActive(true);

            if (raw.skills() != null) {
                job.getSkills().clear();
                job.getSkills().addAll(
                        resolveSkills(raw.skills())
                );
            }

            jobRepository.save(job);

            if (isNew) {
                inserted++;
            } else {
                updated++;
            }
        }

        return new IngestionResult(
                rawJobs.size(),
                inserted,
                updated
        );
    }

    private Set<Skill> resolveSkills(
            List<String> rawSkills) {

        Set<Skill> skills = new HashSet<>();

        for (String rawSkill : rawSkills) {

            if (rawSkill == null || rawSkill.isBlank()) {
                continue;
            }

            String normalizedName = rawSkill
                    .strip()
                    .toLowerCase(Locale.ROOT);

            if (normalizedName.equals("springboot")) {
                normalizedName = "spring boot";
            }

            final String name = normalizedName;

            Skill skill = skillRepository
                    .findByName(name)
                    .orElseGet(() -> {

                        Skill newSkill = new Skill();
                        newSkill.setName(name);

                        return skillRepository.save(newSkill);
                    });

            skills.add(skill);
        }

        return skills;
    }

    private void validate(RawJobDto raw) {

        if (raw == null ||
                raw.jobTitle() == null ||
                raw.jobTitle().isBlank()) {

            throw new IllegalArgumentException(
                    "Job title is required"
            );
        }

        if (raw.jobUrl() == null ||
                raw.jobUrl().isBlank()) {

            throw new IllegalArgumentException(
                    "Job URL is required"
            );
        }

        if (raw.source() == null ||
                raw.source().isBlank()) {

            throw new IllegalArgumentException(
                    "Job source is required"
            );
        }
    }
}