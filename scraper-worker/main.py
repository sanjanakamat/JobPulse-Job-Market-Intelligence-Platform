import json
import logging

from collectors.jsearch import JSearchCollector
from config import DATA_DIR

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)

logger = logging.getLogger(__name__)


def main():

    query = "Java Backend Developer in Bengaluru"

    logger.info("Starting job collection")
    logger.info("Search query: %s", query)

    collector = JSearchCollector()

    jobs = collector.collect(query)

    logger.info("Collected %d jobs", len(jobs))

    if not jobs:
        logger.warning("No job listings returned")
        return

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    output_file = DATA_DIR / "jobs_raw.json"

    with output_file.open("w", encoding="utf-8") as file:

        json.dump(
            jobs,
            file,
            indent=2,
            ensure_ascii=False
        )

    logger.info("Saved jobs to %s", output_file)


if __name__ == "__main__":
    main()