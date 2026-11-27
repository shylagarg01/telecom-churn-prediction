import os
import joblib
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from ..auth import get_current_user_optional
from ..config import settings
from ..ml.preprocessor import preprocessor
from ..models import UserRecord

router = APIRouter(prefix="/settings", tags=["System Settings"])


class ThresholdUpdateRequest(BaseModel):
    threshold: float = Field(..., ge=0.05, le=0.95, description="Decision threshold between 0.05 and 0.95")


@router.get("/threshold")
def get_decision_threshold():
    if preprocessor.config is None:
        preprocessor._load()
    current_th = float((preprocessor.config or {}).get("decision_threshold", 0.39))
    return {
        "threshold": current_th,
        "default_threshold": 0.39,
        "description": "Probability cutoff above which an account is classified as likely to churn.",
    }


@router.put("/threshold")
def update_decision_threshold(
    payload: ThresholdUpdateRequest,
    current_user: Optional[UserRecord] = Depends(get_current_user_optional),
):
    if current_user and hasattr(current_user, "role") and current_user.role.lower() == "viewer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Viewer accounts have read-only permissions and cannot modify the classification threshold.",
        )

    val = round(payload.threshold, 2)
    if preprocessor.config is None:
        preprocessor._load()
    if preprocessor.config is None:
        preprocessor.config = {}

    preprocessor.config["decision_threshold"] = val

    # Persist to disk if artifact exists
    config_path = os.path.join(settings.ARTIFACTS_DIR, "preprocessor_config.joblib")
    if os.path.exists(config_path):
        try:
            joblib.dump(preprocessor.config, config_path)
        except Exception:
            pass

    return {
        "status": "success",
        "threshold": val,
        "message": f"Classification threshold updated to {val}",
    }
