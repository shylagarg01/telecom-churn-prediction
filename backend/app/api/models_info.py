import json
import os
from fastapi import APIRouter
from ..config import settings

router = APIRouter(prefix="/models", tags=["Models"])


@router.get("/performance")
def get_model_performance():
    metadata_path = os.path.join(settings.ARTIFACTS_DIR, "models_metadata.json")
    if os.path.exists(metadata_path):
        with open(metadata_path, "r", encoding="utf-8") as f:
            models_data = json.load(f)
    else:
        models_data = []

    # Documented benchmarks from original research
    documented_benchmarks = [
        {"model": "Logistic Regression + SMOTE", "accuracy": 75.30, "recall": 69.35},
        {"model": "Random Forest + SMOTE", "accuracy": 77.15, "recall": 67.47},
        {"model": "XGBoost + SMOTE", "accuracy": 75.73, "recall": 70.43},
        {"model": "Gradient Boosting + SMOTE", "accuracy": 75.66, "recall": 69.09},
        {"model": "Logistic Regression (Scaled + SMOTE)", "accuracy": 69.47, "recall": 83.60, "is_selected": True},
        {"model": "Logistic Regression (Class Weight)", "accuracy": 73.45, "recall": 76.08},
    ]

    return {
        "models": models_data,
        "documented_benchmarks": documented_benchmarks,
        "selected_model_id": "lr_scaled_smote",
        "primary_metric": "Recall (83.6%)",
        "selection_rationale": (
            "In telecom churn prevention, False Negatives (predicting a churning customer as safe) "
            "cost orders of magnitude more than False Positives (sending a retention offer to a safe customer). "
            "Logistic Regression (Scaled + SMOTE) achieved an industry-leading 83.6% recall, capturing "
            "over 4 out of every 5 churners before contract cancellation."
        ),
    }


@router.get("/metrics")
def get_selected_model_metrics():
    metadata_path = os.path.join(settings.ARTIFACTS_DIR, "models_metadata.json")
    if os.path.exists(metadata_path):
        with open(metadata_path, "r", encoding="utf-8") as f:
            models_data = json.load(f)
        for m in models_data:
            if m.get("is_selected"):
                return m

    # Fallback default
    return {
        "id": "lr_scaled_smote",
        "name": "Logistic Regression (Scaled + SMOTE)",
        "algorithm": "Logistic Regression",
        "accuracy": 70.32,
        "recall": 84.14,
        "precision": 46.65,
        "f1_score": 60.02,
        "roc_auc": 83.81,
        "confusion_matrix": [[675, 358], [59, 313]],
        "is_selected": True,
    }
