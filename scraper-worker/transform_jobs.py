import argparse
import json
import logging

from config import DATA_DIR
from processors.ai_extractor import AIJobExtractor


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)


def transform_job(raw, extractor):

    title = (raw.get("job_title") or "").strip()
    job_url = (raw.get("job_apply_link") or "").strip()

    if not title or not job_url:
        raise ValueError("Job title and URL are required")

    extracted = extractor.extract(
        title=title,
        description=raw.get("job_description") or ""
    )

    work_mode = extracted.work_mode

    if work_mode is None and raw.get("job_is_remote") is True:
        work_mode = "Remote"

    return {
        "job_title": title,
        "role_category": extracted.role_category,
        "company": raw.get("employer_name"),
        "raw_location": raw.get("job_location"),
        "city": raw.get("job_city"),
        "work_mode": work_mode,
        "exp_min": extracted.exp_min,
        "exp_max": extracted.exp_max,
        "sal_min_lpa": None,
        "sal_max_lpa": None,
        "source": "JSearch",
        "job_url": job_url,
        "skills": extracted.skills
    }


def main(limit=None):

    input_file = DATA_DIR / "jobs_raw.json"
    output_file = DATA_DIR / "jobs_processed.json"

    with input_file.open("r", encoding="utf-8") as file:
        raw_jobs = json.load(file)

    if limit is not None:
        raw_jobs = raw_jobs[:limit]

    extractor = AIJobExtractor()

    processed_jobs = []

    for index, raw in enumerate(raw_jobs, start=1):

        logging.info(
            "Processing job %s/%s: %s",
            index,
            len(raw_jobs),
            raw.get("job_title")
        )

        processed = transform_job(raw, extractor)

        processed_jobs.append(processed)

    with output_file.open("w", encoding="utf-8") as file:
        json.dump(
            processed_jobs,
            file,
            indent=4,
            ensure_ascii=False
        )

    logging.info(
        "Successfully processed %s jobs",
        len(processed_jobs)
    )

    logging.info("Output saved to %s", output_file)


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--limit",
        type=int,
        default=None
    )

    args = parser.parse_args()

    main(args.limit)