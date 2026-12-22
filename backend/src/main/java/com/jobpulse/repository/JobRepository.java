package com.jobpulse.repository;
import java.util.Optional;

import com.jobpulse.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobRepository extends
        JpaRepository<Job, Long>,
        JpaSpecificationExecutor<Job> {

    boolean existsByJobUrl(String jobUrl);

    long countByActiveTrue();
    Optional<Job> findByJobUrl(String jobUrl);
}