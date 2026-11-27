import json
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import admin, auth, customers, dashboard, explainability, insights, models_info, predict, system_settings
from .bootstrap import bootstrap_database
from .auth import hash_password
from .config import settings
from .database import Base, SessionLocal, engine, ensure_columns
from .models import ModelMetadataRecord, PredictionRecord, UserRecord


def seed_database_defaults():
    Base.metadata.create_all(bind=engine)
    ensure_columns()
    db = SessionLocal()
    try:
        # Seed 3 Default RBAC User Accounts
        users_count = db.query(UserRecord).count()
        if users_count == 0:
            demo_users = [
                {
                    "email": "admin@churniq.io",
                    "password": "admin123",
                    "full_name": "Sarah Connor",
                    "role": "admin",
                },
                {
                    "email": "analyst@churniq.io",
                    "password": "analyst123",
                    "full_name": "Alex Mercer",
                    "role": "analyst",
                },
                {
                    "email": "viewer@churniq.io",
                    "password": "viewer123",
                    "full_name": "Jordan Lee",
                    "role": "viewer",
                },
            ]
            for u in demo_users:
                user_obj = UserRecord(
                    email=u["email"],
                    hashed_password=hash_password(u["password"]),
                    full_name=u["full_name"],
                    role=u["role"],
                )
                db.add(user_obj)
            db.commit()

        # Check if model metadata already seeded
        meta_count = db.query(ModelMetadataRecord).count()
        if meta_count == 0:
            meta_path = os.path.join(settings.ARTIFACTS_DIR, "models_metadata.json")
            if os.path.exists(meta_path):
                with open(meta_path, "r", encoding="utf-8") as f:
                    models_data = json.load(f)
                for m in models_data:
                    rec = ModelMetadataRecord(
                        id=m["id"],
                        name=m["name"],
                        algorithm=m["algorithm"],
                        technique=m["technique"],
                        accuracy=m["accuracy"],
                        recall=m["recall"],
                        precision=m["precision"],
                        f1_score=m["f1_score"],
                        roc_auc=m["roc_auc"],
                        confusion_matrix=json.dumps(m["confusion_matrix"]),
                        is_selected=m.get("is_selected", False),
                        notes=m.get("notes", ""),
                    )
                    db.add(rec)
                db.commit()

        # Seed initial demo predictions if empty
        pred_count = db.query(PredictionRecord).count()
        if pred_count == 0:
            demo_cases = [
                {
                    "customer_id": "DEMO-7590-VHVEG",
                    "input": {
                        "gender": "Female",
                        "SeniorCitizen": 0,
                        "Partner": "Yes",
                        "Dependents": "No",
                        "tenure": 1,
                        "PhoneService": "No",
                        "MultipleLines": "No phone service",
                        "InternetService": "DSL",
                        "OnlineSecurity": "No",
                        "OnlineBackup": "Yes",
                        "DeviceProtection": "No",
                        "TechSupport": "No",
                        "StreamingTV": "No",
                        "StreamingMovies": "No",
                        "Contract": "Month-to-month",
                        "PaperlessBilling": "Yes",
                        "PaymentMethod": "Electronic check",
                        "MonthlyCharges": 29.85,
                        "TotalCharges": 29.85,
                    },
                    "churn": 1,
                    "prob": 0.684,
                    "risk": "High",
                    "factors": [
                        {
                            "feature": "Contract_Month_to_month",
                            "display_name": "Month-To-Month Contract",
                            "impact": "Increases Risk",
                            "coefficient": 0.85,
                            "description": "Lack of annual commitment drastically raises churn probability.",
                        },
                        {
                            "feature": "tenure",
                            "display_name": "Tenure",
                            "impact": "Increases Risk",
                            "coefficient": -0.74,
                            "description": "Tenure of only 1 month represents highest attrition risk period.",
                        },
                    ],
                    "actions": [
                        "Offer 1-year contract extension with 15% discount.",
                        "Provide $5/mo credit for switching to automatic bank transfer.",
                    ],
                },
                {
                    "customer_id": "DEMO-5575-GNVDE",
                    "input": {
                        "gender": "Male",
                        "SeniorCitizen": 0,
                        "Partner": "No",
                        "Dependents": "No",
                        "tenure": 34,
                        "PhoneService": "Yes",
                        "MultipleLines": "No",
                        "InternetService": "DSL",
                        "OnlineSecurity": "Yes",
                        "OnlineBackup": "No",
                        "DeviceProtection": "Yes",
                        "TechSupport": "No",
                        "StreamingTV": "No",
                        "StreamingMovies": "No",
                        "Contract": "One year",
                        "PaperlessBilling": "No",
                        "PaymentMethod": "Mailed check",
                        "MonthlyCharges": 56.95,
                        "TotalCharges": 1889.5,
                    },
                    "churn": 0,
                    "prob": 0.215,
                    "risk": "Low",
                    "factors": [
                        {
                            "feature": "Contract_One_year",
                            "display_name": "One Year Contract",
                            "impact": "Protective Factor",
                            "coefficient": -0.45,
                            "description": "Active 1-year contract secures baseline loyalty.",
                        },
                        {
                            "feature": "tenure",
                            "display_name": "Tenure",
                            "impact": "Protective Factor",
                            "coefficient": -0.74,
                            "description": "Established 34 months tenure anchors retention.",
                        },
                    ],
                    "actions": [
                        "Maintain proactive quarterly check-in.",
                        "Offer loyalty reward points upon next renewal.",
                    ],
                },
            ]

            for d in demo_cases:
                p_rec = PredictionRecord(
                    customer_id=d["customer_id"],
                    input_data=json.dumps(d["input"]),
                    predicted_churn=d["churn"],
                    churn_probability=d["prob"],
                    risk_level=d["risk"],
                    key_factors=json.dumps(d["factors"]),
                    retention_actions=json.dumps(d["actions"]),
                    model_version="Logistic Regression (Scaled + SMOTE) v1.0",
                    created_by="Sarah Connor (Admin)",
                )
                db.add(p_rec)
            db.commit()
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_database_defaults()
    bootstrap_database()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Production-grade Customer Analytics & Telecom Churn Prediction Platform",
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(customers.router, prefix=settings.API_V1_STR)
app.include_router(predict.router, prefix=settings.API_V1_STR)
app.include_router(models_info.router, prefix=settings.API_V1_STR)
app.include_router(explainability.router, prefix=settings.API_V1_STR)
app.include_router(insights.router, prefix=settings.API_V1_STR)
app.include_router(system_settings.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "app": "CHURNIQ",
        "tagline": settings.TAGLINE,
        "version": settings.VERSION,
        "docs": "/docs",
        "status": "online",
    }


@app.get("/api/health")
def health_check():
    from sqlalchemy import text
    from .ml.predictor import predictor

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "unavailable"
    model_ok = predictor.model is not None
    return {
        "status": "healthy" if (db_status == "connected" and model_ok) else "degraded",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "database": db_status,
        "auth_enabled": True,
        "model_loaded": model_ok,
    }
