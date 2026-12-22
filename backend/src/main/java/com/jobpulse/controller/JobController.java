package com.jobpulse.controller;

import com.jobpulse.dto.JobPageResponse;
import com.jobpulse.service.JobService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.jobpulse.dto.JobDetailsResponse;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {

        this.jobService = jobService;
    }

    @GetMapping
    public JobPageResponse getJobs(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            String city,

            @RequestParam(required = false)
            String workMode,

            @RequestParam(required = false)
            Integer experience,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be non-negative and size must be 1-100"
            );
        }

        if (experience != null && experience < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Experience cannot be negative"
            );
        }

        return jobService.getJobs(
                keyword,
                city,
                workMode,
                experience,
                page,
                size
        );
    }

    @GetMapping("/{id}")
public JobDetailsResponse getJobById(
        @PathVariable Long id) {

    return jobService.getJobById(id);
}
}