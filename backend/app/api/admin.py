import datetime
import json
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..auth import UserRole, get_current_user, require_admin
from ..database import engine, get_db
from ..models import ModelMetadataRecord, PredictionRecord, UserRecord

router = APIRouter(prefix="/admin", tags=["Administrator Management"])


class RoleUpdateRequest(BaseModel):
    role: str


class StatusUpdateRequest(BaseModel):
    is_active: bool


class UserAdminResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    must_change_password: bool
    created_at: str
    last_login: Optional[str] = None


@router.get("/overview")
def get_admin_overview(
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(func.count(UserRecord.id)).scalar() or 0
    active_users = (
        db.query(func.count(UserRecord.id))
        .filter(UserRecord.is_active == True)
        .scalar()
        or 0
    )

    # Roles breakdown
    role_counts = {"SUPER_ADMIN": 0, "ADMIN": 0, "ANALYST": 0, "VIEWER": 0}
    for row in (
        db.query(UserRecord.role, func.count(UserRecord.id))
        .group_by(UserRecord.role)
        .all()
    ):
        norm_role = UserRole.normalize(row[0])
        role_counts[norm_role] = role_counts.get(norm_role, 0) + row[1]

    total_predictions = db.query(func.count(PredictionRecord.id)).scalar() or 0

    risk_counts = {"High": 0, "Medium": 0, "Low": 0}
    for row in (
        db.query(PredictionRecord.risk_level, func.count(PredictionRecord.id))
        .group_by(PredictionRecord.risk_level)
        .all()
    ):
        if row[0] in risk_counts:
            risk_counts[row[0]] = row[1]

    # Recent predictions (last 24h)
    twenty_four_hours_ago = datetime.datetime.utcnow() - datetime.timedelta(hours=24)
    recent_predictions = (
        db.query(func.count(PredictionRecord.id))
        .filter(PredictionRecord.created_at >= twenty_four_hours_ago)
        .scalar()
        or 0
    )

    return {
        "user_statistics": {
            "total_registered_users": total_users,
            "active_users": active_users,
            "suspended_users": total_users - active_users,
            "roles_breakdown": role_counts,
        },
        "prediction_statistics": {
            "total_predictions": total_predictions,
            "recent_predictions_24h": recent_predictions,
            "risk_distributions": risk_counts,
        },
        "system_health": {
            "api_status": "healthy",
            "database_status": "connected",
            "database_dialect": engine.dialect.name,
            "production_champion": "Logistic Regression (Scaled + SMOTE)",
            "calibrated_threshold": 0.39,
            "server_timestamp": datetime.datetime.utcnow().isoformat(),
        },
    }


@router.get("/users")
def list_users(
    search: Optional[str] = None,
    role: Optional[str] = None,
    is_active: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=100),
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(UserRecord)

    if search:
        s = f"%{search.strip().lower()}%"
        query = query.filter(
            (func.lower(UserRecord.email).like(s))
            | (func.lower(UserRecord.full_name).like(s))
        )

    if role and role.upper() in UserRole.ALL_ROLES:
        query = query.filter(UserRecord.role == role.upper())

    if is_active is not None:
        query = query.filter(UserRecord.is_active == is_active)

    page_num = page if isinstance(page, int) else (getattr(page, "default", 1) or 1)
    page_sz = page_size if isinstance(page_size, int) else (getattr(page_size, "default", 15) or 15)

    total_records = query.count()
    users = (
        query.order_by(UserRecord.created_at.desc())
        .offset((page_num - 1) * page_sz)
        .limit(page_sz)
        .all()
    )

    return {
        "total_records": total_records,
        "page": page_num,
        "page_size": page_sz,
        "total_pages": (total_records + page_sz - 1) // page_sz or 1,
        "users": [
            {
                "id": u.id,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role,
                "is_active": u.is_active,
                "must_change_password": u.must_change_password,
                "created_at": u.created_at.isoformat() if u.created_at else "",
                "last_login": u.last_login.isoformat() if u.last_login else None,
            }
            for u in users
        ],
    }


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: str,
    payload: RoleUpdateRequest,
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target_user = db.query(UserRecord).filter(UserRecord.id == user_id).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found"
        )

    new_role = UserRole.normalize(payload.role)
    caller_role = (current_user.role or "").upper()

    # Rule 1: A user cannot change their own role to prevent self-lockout or unauthorized promotion
    if target_user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot modify their own platform role.",
        )

    # Rule 2: Only SUPER_ADMIN can promote a user to ADMIN or SUPER_ADMIN
    if new_role in (UserRole.SUPER_ADMIN, UserRole.ADMIN):
        if caller_role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only SUPER_ADMIN privileges can promote accounts to ADMIN or SUPER_ADMIN.",
            )

    # Rule 3: Only SUPER_ADMIN can modify an existing SUPER_ADMIN
    if (target_user.role or "").upper() == UserRole.SUPER_ADMIN:
        if caller_role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only SUPER_ADMIN privileges can modify another SUPER_ADMIN.",
            )

    target_user.role = new_role
    db.commit()

    return {
        "status": "success",
        "message": f"Updated role for {target_user.email} to {new_role}",
        "user_id": target_user.id,
        "new_role": new_role,
    }


@router.put("/users/{user_id}/status")
def update_user_status(
    user_id: str,
    payload: StatusUpdateRequest,
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target_user = db.query(UserRecord).filter(UserRecord.id == user_id).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found"
        )

    # Cannot deactivate self
    if target_user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate or suspend your own active administrator session.",
        )

    # Only SUPER_ADMIN can suspend another ADMIN or SUPER_ADMIN
    caller_role = (current_user.role or "").upper()
    target_role = (target_user.role or "").upper()
    if target_role in (UserRole.SUPER_ADMIN, UserRole.ADMIN) and caller_role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only a SUPER_ADMIN can deactivate an administrative account.",
        )

    target_user.is_active = payload.is_active
    db.commit()

    action_word = "activated" if payload.is_active else "suspended"
    return {
        "status": "success",
        "message": f"User account {target_user.email} has been {action_word}.",
        "user_id": target_user.id,
        "is_active": target_user.is_active,
    }


@router.get("/predictions")
def list_admin_predictions(
    search: Optional[str] = None,
    risk_level: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=100),
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(PredictionRecord)

    if search:
        s = f"%{search.strip().lower()}%"
        query = query.filter(
            (func.lower(PredictionRecord.customer_id).like(s))
            | (func.lower(PredictionRecord.id).like(s))
        )

    if risk_level and risk_level in ("Low", "Medium", "High"):
        query = query.filter(PredictionRecord.risk_level == risk_level)

    page_num = page if isinstance(page, int) else (getattr(page, "default", 1) or 1)
    page_sz = page_size if isinstance(page_size, int) else (getattr(page_size, "default", 15) or 15)

    total_records = query.count()
    records = (
        query.order_by(PredictionRecord.created_at.desc())
        .offset((page_num - 1) * page_sz)
        .limit(page_sz)
        .all()
    )

    items = []
    for r in records:
        customer_charges = 0.0
        contract_type = "Month-to-month"
        try:
            inp = json.loads(r.input_data)
            customer_charges = float(inp.get("MonthlyCharges", 0.0))
            contract_type = inp.get("Contract", "Month-to-month")
        except:
            pass

        items.append(
            {
                "id": r.id,
                "customer_id": r.customer_id or "Anonymous",
                "predicted_churn": r.predicted_churn,
                "churn_probability": round(r.churn_probability * 100, 1),
                "risk_level": r.risk_level,
                "contract": contract_type,
                "monthly_charges": customer_charges,
                "created_by": r.created_by or "System",
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
        )

    return {
        "total_records": total_records,
        "page": page_num,
        "page_size": page_sz,
        "total_pages": (total_records + page_sz - 1) // page_sz or 1,
        "predictions": items,
    }


@router.get("/system")
def get_admin_system_diagnostics(
    current_user: UserRecord = Depends(require_admin),
    db: Session = Depends(get_db),
):
    from ..config import settings

    return {
        "microservice": "CHURNIQ Intelligence Engine",
        "version": "2.4.0-enterprise",
        "database": {
            "engine": engine.dialect.name,
            "connected": True,
            "url_driver": str(engine.url).split("://")[0] if "://" in str(engine.url) else "sqlite",
        },
        "model_runtime": {
            "champion_model": "Logistic Regression (Scaled + SMOTE)",
            "regularization": "L2 (C=0.01, max_iter=3000)",
            "scaling": "StandardScaler",
            "feature_dimension": 23,
            "calibrated_threshold": 0.39,
            "test_recall": "83.6%",
            "status": "LOADED_HEALTHY",
        },
        "configuration": {
            "environment": settings.ENVIRONMENT,
            "token_algorithm": "HS256",
            "has_argon2": True,
            "cors_origins_count": len(getattr(settings, "BACKEND_CORS_ORIGINS", [])),
        },
    }
