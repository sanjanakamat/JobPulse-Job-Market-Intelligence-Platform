package com.jobpulse.repository;

import com.jobpulse.entity.Job;
import com.jobpulse.dto.CountItem;
import com.jobpulse.dto.SalaryStats;

import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AnalyticsRepository
        extends Repository<Job, Long> {

    @Query("""
        SELECT COUNT(j.id)
        FROM Job j
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        """)
    long countActiveJobs(@Param("role") String role);


    @Query("""
        SELECT COUNT(DISTINCT s.id)
        FROM Job j
        JOIN j.skills s
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        """)
    long countUniqueSkills(@Param("role") String role);


    @Query("""
        SELECT new com.jobpulse.dto.CountItem(
            s.name, COUNT(DISTINCT j.id)
        )
        FROM Job j
        JOIN j.skills s
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        GROUP BY s.name
        ORDER BY COUNT(DISTINCT j.id) DESC, s.name ASC
        """)
    List<CountItem> findTopSkills(
            @Param("role") String role,
            Pageable pageable
    );


    @Query("""
        SELECT new com.jobpulse.dto.CountItem(
            COALESCE(j.city, 'Unknown'), COUNT(j.id)
        )
        FROM Job j
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        GROUP BY COALESCE(j.city, 'Unknown')
        ORDER BY COUNT(j.id) DESC
        """)
    List<CountItem> findJobsByCity(
            @Param("role") String role
    );


    @Query("""
        SELECT new com.jobpulse.dto.CountItem(
            COALESCE(j.roleCategory, 'Unknown'), COUNT(j.id)
        )
        FROM Job j
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        GROUP BY COALESCE(j.roleCategory, 'Unknown')
        ORDER BY COUNT(j.id) DESC
        """)
    List<CountItem> findJobsByRole(
            @Param("role") String role
    );


    @Query("""
        SELECT new com.jobpulse.dto.CountItem(
            COALESCE(j.workMode, 'Unknown'), COUNT(j.id)
        )
        FROM Job j
        WHERE j.active = true
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        GROUP BY COALESCE(j.workMode, 'Unknown')
        ORDER BY COUNT(j.id) DESC
        """)
    List<CountItem> findWorkModeDistribution(
            @Param("role") String role
    );


    @Query("""
        SELECT new com.jobpulse.dto.SalaryStats(
            COUNT(j.id),
            AVG(j.salMinLpa),
            AVG(j.salMaxLpa)
        )
        FROM Job j
        WHERE j.active = true
        AND j.salMinLpa IS NOT NULL
        AND j.salMaxLpa IS NOT NULL
        AND (:role = '' OR LOWER(j.roleCategory) = :role)
        """)
    SalaryStats findSalaryStats(
            @Param("role") String role
    );
}