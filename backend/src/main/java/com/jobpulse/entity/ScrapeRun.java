package com.jobpulse.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "scrape_runs")
public class ScrapeRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "triggered_by_user_id")
    private User triggeredBy;

    private String source;

    private String query;

    private String status = "queued";

    @Column(name = "jobs_found")
    private int jobsFound;

    @Column(name = "jobs_inserted")
    private int jobsInserted;

    @Column(name = "duration_sec", precision = 8, scale = 2)
    private BigDecimal durationSec;

    @Column(name = "error_message")
    private String errorMessage;

    @Column(name = "started_at", updatable = false)
    private OffsetDateTime startedAt = OffsetDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getTriggeredBy() { return triggeredBy; }
    public void setTriggeredBy(User triggeredBy) { this.triggeredBy = triggeredBy; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getJobsFound() { return jobsFound; }
    public void setJobsFound(int jobsFound) { this.jobsFound = jobsFound; }
    public int getJobsInserted() { return jobsInserted; }
    public void setJobsInserted(int jobsInserted) { this.jobsInserted = jobsInserted; }
    public BigDecimal getDurationSec() { return durationSec; }
    public void setDurationSec(BigDecimal durationSec) { this.durationSec = durationSec; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public OffsetDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(OffsetDateTime startedAt) { this.startedAt = startedAt; }
}
