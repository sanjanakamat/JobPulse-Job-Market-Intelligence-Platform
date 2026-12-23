package com.jobpulse.repository;

import com.jobpulse.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import java.util.List;
public interface SkillRepository extends JpaRepository<Skill, Long> {

    Optional<Skill> findByName(String name);

    boolean existsByName(String name);
    List<Skill> findByNameContainingIgnoreCaseOrderByNameAsc(
            String name,
            Pageable pageable
    );
}