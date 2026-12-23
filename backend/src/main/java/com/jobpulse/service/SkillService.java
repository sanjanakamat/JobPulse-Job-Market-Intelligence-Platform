package com.jobpulse.service;

import com.jobpulse.entity.Skill;
import com.jobpulse.repository.SkillRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SkillService {

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    @Transactional(readOnly = true)
    public List<String> searchSkills(
            String search,
            int limit) {

        if (limit < 1 || limit > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Limit must be between 1 and 100"
            );
        }

        return skillRepository
                .findByNameContainingIgnoreCaseOrderByNameAsc(
                    search.strip(),
                    PageRequest.of(0, limit)
                )
                .stream()
                .map(Skill::getName)
                .toList();
    }
}