package com.jobpulse.repository;

import com.jobpulse.entity.ScrapeRun;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScrapeRunRepository
        extends JpaRepository<ScrapeRun, Long> {
}