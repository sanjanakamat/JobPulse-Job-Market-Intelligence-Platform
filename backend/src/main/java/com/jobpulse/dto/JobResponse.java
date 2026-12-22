package com.jobpulse.dto;

import com.jobpulse.entity.Job;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record JobResponse(

        Long id,
        String jobTitle,
        String roleCategory,
        String company,
        String city,
        String workMode,
        Integer expMin,
        Integer expMax,
        BigDecimal salMinLpa,
        BigDecimal salMaxLpa,
        String source,
        String jobUrl,
        OffsetDateTime lastSeenAt

) {

    public static JobResponse fromEntity(Job job) {

        return new JobResponse(
                job.getId(),
                job.getJobTitle(),
                job.getRoleCategory(),
                job.getCompany(),
                job.getCity(),
                job.getWorkMode(),
                job.getExpMin(),
                job.getExpMax(),
                job.getSalMinLpa(),
                job.getSalMaxLpa(),
                job.getSource(),
                job.getJobUrl(),
                job.getLastSeenAt()
        );
    }
}