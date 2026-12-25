# JobPulse — Job Market Intelligence Platform

JobPulse is a full-stack application for exploring job market demand, comparing career paths, and identifying technical skill gaps using collected job listings. It combines a Spring Boot REST API, a React dashboard, PostgreSQL, Redis caching, and a Python data-processing pipeline with Gemini-assisted role classification and skill normalization.

The project uses a historical job-listing dataset. It is an analytical tool, not a live job board or a guarantee of current vacancies.

## Features

- **Market intelligence:** job counts, skill demand, leading locations, work-mode distribution, and salary statistics where salary information is available.
- **Job exploration:** keyword search, location, work-mode and experience filters, server-side pagination, job details, and original listing links.
- **Career comparison:** compare two roles by demand, skills, locations, and disclosed salary data.
- **Personalized skill-gap analysis:** set a target role, maintain a skills profile, and identify matched and missing skills against the most requested market skills.
- **Application tracker:** bookmark jobs, update application status (Saved, Applied, Interviewing), and record notes.
- **Authentication:** registration, BCrypt password hashing, JWT-based authentication, and backend access controls.
- **Data processing:** Python transformation of historical Naukri listings, Gemini-assisted role classification and skill normalization, and Java ingestion with deduplication by listing URL.
- **Performance and reliability:** Redis caching for market overview analytics, database migrations with Flyway, health endpoints, and validation.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn-style components, Radix UI |
| UI and data | Recharts, TanStack Query, TanStack Table, React Router, React Hook Form, Zod, Lucide |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA, Hibernate, Maven |
| Storage | PostgreSQL, Redis, Flyway |
| Data processing | Python, Google Gemini API, Pydantic; optional JSearch collector |
| Development | Docker Compose, Git, Postman, JUnit, Vitest |

## System architecture

```mermaid
flowchart LR
    U[User] --> F[React frontend]
    F <-->|HTTP / JSON| V[Vite proxy - local development]
    V <--> C[Spring Boot REST controllers]
    C --> S[Services and Spring Security]
    S <--> R[(Redis cache)]
    S <--> J[JPA repositories]
    J <--> P[(PostgreSQL)]
    N[Historical Naukri records] --> W[Python data processor]
    Q[Optional JSearch collector] --> W
    W <-->|Role and skill extraction| A[Gemini API]
    W --> O[Normalized job JSON]
    O --> I[Java ingestion service]
    I --> J
```

The frontend never connects directly to the database. Spring Boot validates and processes HTTP requests, accesses data through JPA repositories, and returns JSON DTOs. TanStack Query handles frontend server-state management. Redis caches analytics on the server side; the frontend cache and Redis serve different purposes.

The Vite proxy forwards local API requests to the backend. A deployed version requires an appropriately configured production web server or reverse proxy.

## Data processing and AI

The Python worker supports processing previously collected Naukri listings and includes a JSearch collection path.

```mermaid
flowchart TD
    A[Collected job records] --> B[Python cleaning and validation]
    B --> C[Gemini role classification and skill normalization]
    B --> D[Deterministic experience and location parsing]
    C --> E[Normalized job records]
    D --> E
    E --> F[Java ingestion]
    F --> G[Resolve skills and upsert by job URL]
    G --> H[(PostgreSQL)]
    H --> I[Analytics and skill-gap APIs]
    I --> J[React dashboard]
```

Gemini is used to classify job roles and consolidate technical skill names. It is not used to invent missing salaries or generate dashboard statistics. Analytics and skill-gap coverage are calculated by the Java backend from stored listing data. The current application uses an existing historical dataset; automated collection and scheduled refreshes are future work. A salary that was not disclosed remains unknown rather than being treated as zero.

## Database design

The diagram focuses on core entities and relationships; Flyway migrations define the authoritative schema.

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : has
    USERS ||--o{ SAVED_JOBS : tracks
    JOBS ||--o{ SAVED_JOBS : bookmarked_as
    JOBS ||--o{ JOB_SKILLS : requires
    SKILLS ||--o{ JOB_SKILLS : belongs_to
    USERS |o--o{ SCRAPE_RUNS : may_trigger

    USERS {
        bigint id PK
        varchar email UK
        varchar name
        varchar password_hash
        timestamptz created_at
    }
    USER_PROFILES {
        bigint user_id PK, FK
        varchar target_role
        jsonb skills_json
        timestamptz updated_at
    }
    JOBS {
        bigint id PK
        text job_title
        varchar role_category
        text company
        text raw_location
        varchar city
        varchar work_mode
        int exp_min
        int exp_max
        decimal sal_min_lpa
        decimal sal_max_lpa
        varchar source
        text job_url UK
        timestamptz first_seen_at
        timestamptz last_seen_at
        boolean is_active
    }
    SKILLS {
        bigint id PK
        varchar name UK
    }
    JOB_SKILLS {
        bigint job_id PK, FK
        bigint skill_id PK, FK
    }
    SAVED_JOBS {
        bigint id PK
        bigint user_id FK
        bigint job_id FK
        varchar status
        text notes
        timestamptz updated_at
    }
    SCRAPE_RUNS {
        bigint id PK
        bigint triggered_by_user_id FK
        varchar source
        varchar query
        varchar status
        timestamptz started_at
    }
```

The scrape-run schema supports future ingestion tracking; the current release does not expose an automated scraping dashboard.

## REST API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/jobs` | Search, filter, and paginate jobs |
| GET | `/api/jobs/{id}` | Job details and skills |
| GET | `/api/skills` | Skill suggestions |
| GET | `/api/analytics/overview` | Market overview, optionally filtered by role |
| GET | `/api/analytics/compare` | Compare two roles |
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Authenticate and obtain JWT |
| GET | `/api/me` | Current authenticated user |
| GET | `/api/me/profile` | Retrieve career profile |
| PUT | `/api/me/profile` | Update target role and skills |
| GET | `/api/me/skill-gap` | Personalized skill-gap report |
| GET | `/api/me/saved-jobs` | List saved jobs |
| POST | `/api/me/saved-jobs` | Save a job |
| PATCH | `/api/me/saved-jobs/{id}` | Modify application status and notes |
| DELETE | `/api/me/saved-jobs/{id}` | Remove a saved record |
| GET | `/api/admin/check` | Administrator permission check |
| GET | `/actuator/health` | Application health |

Protected endpoints accept an `Authorization: Bearer <access-token>` header. Saved-job update and delete operations use the saved-record ID, not the original job ID.

Example public request:

```http
GET /api/jobs?keyword=Java&city=Bengaluru&page=0&size=10
```

## Project structure

```text
JobPulse/
├── backend/
│   ├── src/main/java/com/jobpulse/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── service/
│   │   └── util/
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   └── lib/
│   ├── package.json
│   └── vite.config.ts
├── scraper-worker/
│   ├── collectors/
│   ├── processors/
│   ├── config.py
│   ├── main.py
│   ├── transform_jobs.py
│   ├── transform_naukri.py
│   └── requirements.txt
├── docker-compose.yml
└── README.md
```

## Local development

### Prerequisites

- Java 21
- Node.js 22 LTS (or a newer version supported by the installed frontend tooling) and npm
- Docker with Docker Compose
- Git
- Python 3 for optional data processing

### 1. Clone the repository

```powershell
git clone https://github.com/sanjanakamat/JobPulse-Job-Market-Intelligence-Platform.git
cd JobPulse-Job-Market-Intelligence-Platform
```

### 2. Configure environment variables

Create a private `.env` file at the repository root. Use the values required by the checked-in `docker-compose.yml` and `backend/src/main/resources/application.yml`.

```dotenv
DB_USERNAME=replace_with_local_database_username
DB_PASSWORD=replace_with_local_database_password
JWT_SECRET=replace_with_a_strong_random_secret
```

The database credentials must match the PostgreSQL container configuration. Use a cryptographically random signing secret with the format required by the backend JWT configuration. If running the optional Python processors, configure the required Gemini API key in the same root environment file according to `scraper-worker/config.py`. The optional JSearch collector requires its own API credentials.

Do not commit private environment files, database credentials, JWT signing secrets, or API keys.

### 3. Start database services

From the repository root:

```powershell
docker compose up -d
docker compose ps
```

Use the PostgreSQL and Redis host ports configured in the repository. Spring Boot reads its database and Redis settings from `application.yml`.

### 4. Run the backend

In a separate terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The backend is available at:

- API: http://localhost:8080
- Health check: http://localhost:8080/actuator/health

Flyway applies the database migrations on startup. A fresh database may initially contain no listings; ingestion is a separate step.

### 5. Run the frontend

From the repository root, in another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

By default the Vite proxy forwards API requests to http://localhost:8080. If you change the backend address, copy `frontend/.env.example` to `frontend/.env.local` and adjust `BACKEND_URL`.

### 6. Optional: Data ingestion

The application can be run without the Python worker if the database has already been populated. To prepare new normalized data, install the worker dependencies:

```powershell
cd scraper-worker
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

The worker includes `transform_naukri.py` for historical Naukri records and `transform_jobs.py` for the other collection path. Check their input/output paths and command-line options before execution, and configure a valid Gemini key where required.

To load compatible normalized JSON into the database, set the backend's `jobpulse.ingestion.file` to the data file (relative to the backend working directory or an absolute path), temporarily set `jobpulse.ingestion.enabled` to `true`, and start Spring Boot. After ingestion, disable startup ingestion again.

Do not assume the historical input dataset is included in a clean clone. Supply an authorized dataset if needed; without one, the market dashboard can be empty.

### Stop local services

From the root, after stopping the backend and frontend:

```powershell
docker compose stop
```

This stops the containers without removing their configured persistent volumes.

## Tests

Backend (with required local database, Redis and environment configuration available):

```powershell
cd backend
.\mvnw.cmd clean test
```

Frontend (from the repository root):

```powershell
cd frontend
npm ci
npm test
npm run build
```

Frontend unit tests cover query encoding, experience and salary formatting, and safe external URLs. Live integration checks include login, navigation, filtering, profile persistence, skill-gap updates and saved-job operations.

## Application screens

The primary screens are the market overview, explore jobs, role comparison, login/registration, career profile, skill-gap analysis, and saved-job tracker. Run the frontend locally to explore them with the available dataset.

## Performance Benchmark

Benchmarked the market analytics API using 100 cache-miss
and 100 cache-hit requests after application warm-up.

| Metric | Cache Miss | Cache Hit |
|---|---:|---:|
| Average latency | 30.587 ms | 8.222 ms |
| Median latency | 27.940 ms | 6.774 ms |
| Successful requests | 100% | 100% |

Redis caching reduced average API latency by 73.12%,
achieving a 3.72x speedup under sequential local testing.

The reproducible benchmark script and recorded results
are available in the benchmarks directory.

### PostgreSQL Indexing Benchmark

Evaluated B-tree indexing using 200,000 synthetic
job records in a temporary PostgreSQL table.

| Metric | Without Index | With Index |
|---|---:|---:|
| Average execution time | 16.878 ms | 5.661 ms |
| Minimum execution time | 14.646 ms | 4.541 ms |
| Maximum execution time | 22.285 ms | 7.284 ms |
| Execution plan | Sequential Scan | Bitmap Heap Scan |

The indexed query achieved a 66.46% reduction in
average execution time and a 2.98x speedup.

Each scenario was measured across 20 executions
after warm-up. Benchmark data was rolled back
after testing.

## Limitations and next steps

- The initial dataset is historical and does not represent current hiring demand across the entire job market.
- Duplicate postings with different URLs can remain; stronger deduplication and location normalization would improve analytics quality.
- Salary and working arrangements can be unknown when the source does not disclose them.
- Skill-gap coverage evaluates a limited set of requested skills; it is not a hiring probability or a complete assessment of competence.
- JWT storage uses sessionStorage for local development. Production authentication hardening, secure deployment, and rate limiting are planned improvements.
- Automated fresh collection, scheduled ingestion, historical trend analysis, and expanded admin workflows are future enhancements.

## Author

Sanjana Kamat

Java backend and full-stack portfolio project.
