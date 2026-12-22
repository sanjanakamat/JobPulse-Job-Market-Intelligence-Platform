package com.jobpulse.dto;

import com.jobpulse.entity.Job;
import com.jobpulse.entity.Skill;

import java.time.OffsetDateTime;
import java.util.List;

public record JobDetailsResponse(

        JobResponse job,
        String rawLocation,
        OffsetDateTime firstSeenAt,
        List<String> skills

) {

    public static JobDetailsResponse fromEntity(Job job) {

        return new JobDetailsResponse(

                JobResponse.fromEntity(job),

                job.getRawLocation(),

                job.getFirstSeenAt(),

                job.getSkills()
                        .stream()
                        .map(Skill::getName)
                        .sorted()
                        .toList()
        );
    }
}