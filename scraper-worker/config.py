import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

load_dotenv(ROOT_DIR / ".env")

JSEARCH_API_KEY = os.getenv("JSEARCH_API_KEY")

JSEARCH_BASE_URL = (
    "https://api.openwebninja.com/jsearch"
)

REQUEST_TIMEOUT = 60

DATA_DIR = BASE_DIR / "data"