BEGIN;

-- Temporary benchmark table
CREATE TEMP TABLE benchmark_jobs (
    id BIGINT,
    job_title TEXT,
    company TEXT,
    city VARCHAR(100),
    role_category VARCHAR(100)
) ON COMMIT DROP;

-- Generate 200,000 synthetic job records
INSERT INTO benchmark_jobs
SELECT
    i,
    'Software Developer ' || i,
    'Company ' || (i % 500),
    CASE
        WHEN i % 100 = 0 THEN 'Bengaluru'
        ELSE 'City ' || (i % 30)
    END,
    'Backend Developer'
FROM generate_series(1, 200000) AS i;

ANALYZE benchmark_jobs;

-- Record benchmark measurements
CREATE TEMP TABLE benchmark_results (
    mode TEXT,
    iteration INT,
    execution_ms DOUBLE PRECISION,
    scan_type TEXT
) ON COMMIT DROP;

DO $$
DECLARE
    phase INT;
    i INT;
    plan JSON;
    test_mode TEXT;
BEGIN

    FOR phase IN 1..2 LOOP

        IF phase = 1 THEN

            test_mode := 'Without Index';

        ELSE

            CREATE INDEX idx_benchmark_city
            ON benchmark_jobs(city);

            ANALYZE benchmark_jobs;

            test_mode := 'With Index';

        END IF;

        FOR i IN 0..20 LOOP

            EXECUTE '
                EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
                SELECT COUNT(*)
                FROM benchmark_jobs
                WHERE city = ''Bengaluru''
            ' INTO plan;

            -- Exclude the first execution as warm-up
            IF i > 0 THEN

                INSERT INTO benchmark_results
                VALUES (
                    test_mode,
                    i,
                    (plan->0->>'Execution Time')::DOUBLE PRECISION,
                    plan->0->'Plan'->'Plans'->0->>'Node Type'
                );

            END IF;

        END LOOP;

    END LOOP;

END $$;

-- Display statistics
SELECT
    mode,
    COUNT(*) AS executions,
    ROUND(AVG(execution_ms)::NUMERIC, 3) AS average_ms,
    ROUND(MIN(execution_ms)::NUMERIC, 3) AS minimum_ms,
    ROUND(MAX(execution_ms)::NUMERIC, 3) AS maximum_ms,
    STRING_AGG(DISTINCT scan_type, ', ') AS scan_types
FROM benchmark_results
GROUP BY mode;

-- Display percentage improvement
WITH averages AS (
    SELECT
        AVG(execution_ms) FILTER (
            WHERE mode = 'Without Index'
        ) AS without_index,
        AVG(execution_ms) FILTER (
            WHERE mode = 'With Index'
        ) AS with_index
    FROM benchmark_results
)
SELECT
    ROUND(
        ((without_index - with_index) /
        without_index * 100)::NUMERIC, 2
    ) AS latency_reduction_percent,
    ROUND(
        (without_index / with_index)::NUMERIC, 2
    ) AS speedup
FROM averages;

-- Roll back everything created by this benchmark
ROLLBACK;