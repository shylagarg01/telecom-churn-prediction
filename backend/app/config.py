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
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "https://*.vercel.app",
        "https://*.render.com",
        "*",
    ]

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
