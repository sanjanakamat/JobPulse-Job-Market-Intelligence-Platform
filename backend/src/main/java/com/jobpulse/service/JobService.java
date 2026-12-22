package com.jobpulse.service;

import com.jobpulse.dto.JobResponse;
import com.jobpulse.dto.JobPageResponse;
import com.jobpulse.entity.Job;
import com.jobpulse.repository.JobRepository;
import com.jobpulse.specification.JobSpecification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.jobpulse.dto.JobDetailsResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    @Transactional(readOnly = true)
    public JobPageResponse getJobs(
            String keyword,
            String city,
            String workMode,
            Integer experience,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "lastSeenAt",
                        "id"
                )
        );

        Page<Job> jobs = jobRepository.findAll(
                JobSpecification.filter(
                        keyword,
                        city,
                        workMode,
                        experience
                ),
                pageable
        );

        Page<JobResponse> response =
                jobs.map(JobResponse::fromEntity);

        return JobPageResponse.fromPage(response);
    }

    @Transactional(readOnly = true)
public JobDetailsResponse getJobById(Long id) {

    Job job = jobRepository.findById(id)

            .filter(Job::isActive)

            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Job not found with ID: " + id
                    )
            );

    return JobDetailsResponse.fromEntity(job);
}
}