package com.jobpulse.repository;

import com.jobpulse.entity.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface SavedJobRepository
        extends JpaRepository<SavedJob, Long> {

    List<SavedJob> findByUser_Id(Long userId);

    Optional<SavedJob> findByUser_IdAndJob_Id(
            Long userId, Long jobId);

    boolean existsByUser_IdAndJob_Id(
            Long userId, Long jobId);
}