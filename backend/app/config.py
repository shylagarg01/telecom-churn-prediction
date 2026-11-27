import os
from typing import List


class Settings:
    PROJECT_NAME: str = "CHURNIQ - Customer Intelligence & Churn Prediction Platform"
    TAGLINE: str = "Customer Intelligence & Churn Prediction Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # Database: Supports PostgreSQL (Render, Neon, Supabase) or local SQLite fallback
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./telecom_churn.db")

    # CORS origins
    # Comma-separated explicit origins via CORS_ORIGINS; *.vercel.app previews allowed via regex
    BACKEND_CORS_ORIGINS: List[str] = [
        o.strip().rstrip("/")
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://localhost:8000",
        ).split(",")
        if o.strip()
    ]
    CORS_ORIGIN_REGEX: str = os.getenv(
        "CORS_ORIGIN_REGEX",
        r"https://.*\.vercel\.app|http://localhost:\d+|http://127\.0\.0\.1:\d+",
    )

    # Model Artifacts Path
    ARTIFACTS_DIR: str = os.getenv(
        "ARTIFACTS_DIR",
        os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "artifacts"),
    )

    # Dataset Path
    DATASET_PATH: str = os.getenv(
        "DATASET_PATH",
        os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
            "WA_Fn-UseC_-Telco-Customer-Churn.csv",
        ),
    )


settings = Settings()
