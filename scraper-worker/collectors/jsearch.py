import requests

from config import (
    JSEARCH_API_KEY,
    JSEARCH_BASE_URL,
    REQUEST_TIMEOUT
)


class JSearchCollector:

    def __init__(self):

        if not JSEARCH_API_KEY:
            raise ValueError(
                "JSEARCH_API_KEY is not configured"
            )

        self.headers = {
            "x-api-key": JSEARCH_API_KEY
        }

    def collect(self, query: str) -> list[dict]:

        url = f"{JSEARCH_BASE_URL}/search-v2"

        params = {
            "query": query,
            "country": "in",
            "date_posted": "all"
        }

        response = requests.get(
            url,
            headers=self.headers,
            params=params,
            timeout=REQUEST_TIMEOUT
        )

        response.raise_for_status()

        payload = response.json()

        if payload.get("status") != "OK":
            raise RuntimeError(
                "JSearch returned an unsuccessful response"
            )

        jobs = payload["data"]["jobs"]

        if not isinstance(jobs, list):
            raise ValueError(
                "Unexpected JSearch response format"
            )

        return jobs