import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./testmaker.db")
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "20"))
SEED_ON_START = os.getenv("SEED_ON_START", "1") == "1"
