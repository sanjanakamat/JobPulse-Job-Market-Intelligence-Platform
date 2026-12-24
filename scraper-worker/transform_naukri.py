import argparse
import json
import logging

from config import DATA_DIR

from processors.naukri_processor import NaukriProcessor


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)


BATCH_SIZE = 10


def main(limit=None):

    input_file = DATA_DIR / "naukri_raw.json"

    output_file = DATA_DIR / (
        "naukri_preview.json"
        if limit is not None
        else "naukri_processed.json"
    )

    with input_file.open("r", encoding="utf-8-sig") as file:
        raw_jobs = json.load(file)

    if limit is not None:
        raw_jobs = raw_jobs[:limit]

    processor = NaukriProcessor()

    processed_jobs = []

    logging.info(
        "Total jobs to process: %s",
        len(raw_jobs)
    )

    for start in range(0, len(raw_jobs), BATCH_SIZE):

        batch = raw_jobs[start:start + BATCH_SIZE]

        logging.info(
            "Processing jobs %s to %s",
            start + 1,
            start + len(batch)
        )

        result = processor.process_batch(batch)

        processed_jobs.extend(result)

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

    logging.info(
        "Output saved to %s",
        output_file
    )


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--limit",
        type=int,
        default=None
    )

    args = parser.parse_args()

    main(args.limit)