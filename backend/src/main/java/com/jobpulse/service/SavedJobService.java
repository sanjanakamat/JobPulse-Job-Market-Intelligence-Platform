package com.jobpulse.service;

import com.jobpulse.dto.SaveJobRequest;
import com.jobpulse.dto.SavedJobResponse;
import com.jobpulse.dto.UpdateSavedJobRequest;

import com.jobpulse.entity.Job;
import com.jobpulse.entity.User;
import com.jobpulse.entity.SavedJob;

import com.jobpulse.repository.JobRepository;
import com.jobpulse.repository.UserRepository;
import com.jobpulse.repository.SavedJobRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public SavedJobService(
            SavedJobRepository savedJobRepository,
            JobRepository jobRepository,
            UserRepository userRepository) {

        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SavedJobResponse saveJob(
            Long userId,
            SaveJobRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );

        Job job = jobRepository.findById(request.jobId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Job not found"
                        )
                );

        if (savedJobRepository.existsByUser_IdAndJob_Id(
                userId, job.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Job already saved"
            );
        }

        SavedJob savedJob = new SavedJob();

        savedJob.setUser(user);
        savedJob.setJob(job);
        savedJob.setStatus("Saved");
        savedJob.setUpdatedAt(OffsetDateTime.now());

        return toResponse(
                savedJobRepository.save(savedJob)
        );
    }

    @Transactional(readOnly = true)
    public List<SavedJobResponse> getSavedJobs(Long userId) {

        return savedJobRepository
                .findAllByUser_IdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SavedJobResponse updateSavedJob(
            Long userId,
            Long savedJobId,
            UpdateSavedJobRequest request) {

        SavedJob savedJob =
                findOwnedSavedJob(savedJobId, userId);

        if (request.status() == null
                && request.notes() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No fields to update"
            );
        }

        if (request.status() != null) {
            savedJob.setStatus(request.status());
        }

        if (request.notes() != null) {
            savedJob.setNotes(request.notes().strip());
        }

        savedJob.setUpdatedAt(OffsetDateTime.now());

        return toResponse(savedJob);
    }

    @Transactional
    public void deleteSavedJob(
            Long userId,
            Long savedJobId) {

        SavedJob savedJob =
                findOwnedSavedJob(savedJobId, userId);

        savedJobRepository.delete(savedJob);
    }

    private SavedJob findOwnedSavedJob(
            Long savedJobId,
            Long userId) {

        return savedJobRepository
                .findByIdAndUser_Id(savedJobId, userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Saved job not found"
                        )
                );
    }

    private SavedJobResponse toResponse(SavedJob savedJob) {

        Job job = savedJob.getJob();

        return new SavedJobResponse(
                savedJob.getId(),
                job.getId(),
                job.getJobTitle(),
                job.getCompany(),
                job.getCity(),
                job.getWorkMode(),
                job.getJobUrl(),
                savedJob.getStatus(),
                savedJob.getNotes(),
                savedJob.getUpdatedAt()
        );
    }
}