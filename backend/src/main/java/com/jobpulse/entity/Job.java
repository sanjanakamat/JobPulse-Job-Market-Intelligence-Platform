package com.jobpulse.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "jobs")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_title")
    private String jobTitle;

    @Column(name = "role_category")
    private String roleCategory;

    private String company;

    @Column(name = "raw_location")
    private String rawLocation;

    private String city;

    @Column(name = "work_mode")
    private String workMode;

    @Column(name = "exp_min")
    private Integer expMin;

    @Column(name = "exp_max")
    private Integer expMax;

    @Column(name = "sal_min_lpa", precision = 6, scale = 2)
    private BigDecimal salMinLpa;

    @Column(name = "sal_max_lpa", precision = 6, scale = 2)
    private BigDecimal salMaxLpa;

    private String source;

    @Column(name = "job_url")
    private String jobUrl;

    @Column(name = "first_seen_at", updatable = false)
    private OffsetDateTime firstSeenAt = OffsetDateTime.now();

    @Column(name = "last_seen_at")
    private OffsetDateTime lastSeenAt = OffsetDateTime.now();

    @Column(name = "is_active")
    private boolean active = true;

    @ManyToMany
    @JoinTable(name = "job_skills",
            joinColumns = @JoinColumn(name = "job_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> skills = new HashSet<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getRoleCategory() { return roleCategory; }
    public void setRoleCategory(String roleCategory) { this.roleCategory = roleCategory; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getRawLocation() { return rawLocation; }
    public void setRawLocation(String rawLocation) { this.rawLocation = rawLocation; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getWorkMode() { return workMode; }
    public void setWorkMode(String workMode) { this.workMode = workMode; }
    public Integer getExpMin() { return expMin; }
    public void setExpMin(Integer expMin) { this.expMin = expMin; }
    public Integer getExpMax() { return expMax; }
    public void setExpMax(Integer expMax) { this.expMax = expMax; }
    public BigDecimal getSalMinLpa() { return salMinLpa; }
    public void setSalMinLpa(BigDecimal salMinLpa) { this.salMinLpa = salMinLpa; }
    public BigDecimal getSalMaxLpa() { return salMaxLpa; }
    public void setSalMaxLpa(BigDecimal salMaxLpa) { this.salMaxLpa = salMaxLpa; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public String getJobUrl() { return jobUrl; }
    public void setJobUrl(String jobUrl) { this.jobUrl = jobUrl; }
    public OffsetDateTime getFirstSeenAt() { return firstSeenAt; }
    public void setFirstSeenAt(OffsetDateTime firstSeenAt) { this.firstSeenAt = firstSeenAt; }
    public OffsetDateTime getLastSeenAt() { return lastSeenAt; }
    public void setLastSeenAt(OffsetDateTime lastSeenAt) { this.lastSeenAt = lastSeenAt; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Set<Skill> getSkills() { return skills; }
    public void setSkills(Set<Skill> skills) { this.skills = skills; }
}
