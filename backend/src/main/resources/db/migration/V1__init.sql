CREATE TABLE jobs (
    id            BIGSERIAL PRIMARY KEY,
    job_title     TEXT NOT NULL,
    role_category VARCHAR(100),
    company       TEXT,
    raw_location  TEXT,
    city          VARCHAR(100),
    work_mode     VARCHAR(10) CHECK (work_mode IN ('Onsite', 'Hybrid', 'Remote')),
    exp_min       INT,
    exp_max       INT,
    sal_min_lpa   NUMERIC(6,2),
    sal_max_lpa   NUMERIC(6,2),
    source        VARCHAR(50) NOT NULL,
    job_url       TEXT NOT NULL UNIQUE,
    first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_seen_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX idx_jobs_role ON jobs (role_category);
CREATE INDEX idx_jobs_city ON jobs (city);

CREATE TABLE skills (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE job_skills (
    job_id   BIGINT NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills (id),
    PRIMARY KEY (job_id, skill_id)
);
CREATE INDEX idx_job_skills_skill ON job_skills (skill_id);

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    name          VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
    user_id     BIGINT PRIMARY KEY REFERENCES users (id),
    target_role VARCHAR(100),
    skills_json JSONB NOT NULL DEFAULT '[]',
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE saved_jobs (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users (id),
    job_id     BIGINT NOT NULL REFERENCES jobs (id),
    status     VARCHAR(20) NOT NULL DEFAULT 'Saved'
               CHECK (status IN ('Saved', 'Applied', 'Interviewing')),
    notes      TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, job_id)
);

CREATE TABLE scrape_runs (
    id                   BIGSERIAL PRIMARY KEY,
    triggered_by_user_id BIGINT REFERENCES users (id),
    source               VARCHAR(50) NOT NULL,
    query                VARCHAR(200) NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'queued',
    jobs_found           INT NOT NULL DEFAULT 0,
    jobs_inserted        INT NOT NULL DEFAULT 0,
    duration_sec         NUMERIC(8,2),
    error_message        TEXT,
    started_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
