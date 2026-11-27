import csv
import io
import json
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from ..auth import get_current_user_optional, require_roles
from ..database import get_db
from ..ml.predictor import predictor
from ..models import PredictionRecord, UserRecord
from ..schemas import CustomerInputSchema, PredictionResponseSchema

router = APIRouter(prefix="", tags=["Predictions"])


@router.post("/predict", response_model=PredictionResponseSchema)
def create_prediction(
    customer: CustomerInputSchema,
    db: Session = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user_optional),
):
    # RBAC check: Viewers cannot create permanent prediction records
    if current_user and hasattr(current_user, "role") and current_user.role.lower() == "viewer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Viewer accounts have read-only permissions. Switch to an Analyst or Admin account to submit and persist predictions.",
        )

    data = customer.model_dump()
    result = predictor.predict(data)

    cust_id = customer.customerID or f"CUST-{uuid.uuid4().hex[:8].upper()}"
    creator_name = current_user.full_name if (current_user and hasattr(current_user, "full_name")) else "System Analyst"

    # Persist in Database
    db_record = PredictionRecord(
        customer_id=cust_id,
        input_data=json.dumps(data),
        predicted_churn=result["predicted_churn"],
        churn_probability=result["churn_probability"],
        risk_level=result["risk_level"],
        key_factors=json.dumps(result["key_factors"]),
        retention_actions=json.dumps(result["retention_actions"]),
        model_version=result["model_version"],
        created_by=creator_name,
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    return {
        "id": db_record.id,
        "customer_id": cust_id,
        "predicted_churn": result["predicted_churn"],
        "predicted_label": result["predicted_label"],
        "churn_probability": result["churn_probability"],
        "churn_percentage": result["churn_percentage"],
        "risk_level": result["risk_level"],
        "model_name": result["model_name"],
        "model_version": result["model_version"],
        "key_factors": result["key_factors"],
        "retention_actions": result["retention_actions"],
        "customer_summary": result["customer_summary"],
        "created_at": db_record.created_at.isoformat(),
    }


@router.get("/predictions")
def list_predictions(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    risk: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(PredictionRecord)

    if risk and risk.lower() != "all":
        query = query.filter(PredictionRecord.risk_level == risk.capitalize())

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (PredictionRecord.customer_id.ilike(search_term))
            | (PredictionRecord.id.ilike(search_term))
        )

    total_count = query.count()
    records = (
        query.order_by(PredictionRecord.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = []
    for r in records:
        try:
            inp = json.loads(r.input_data)
        except Exception:
            inp = {}
        items.append(
            {
                "id": r.id,
                "customer_id": r.customer_id,
                "predicted_churn": r.predicted_churn,
                "predicted_label": "Likely to Churn" if r.predicted_churn == 1 else "Unlikely to Churn",
                "churn_probability": round(r.churn_probability * 100, 1),
                "risk_level": r.risk_level,
                "monthly_charges": inp.get("MonthlyCharges", 0.0),
                "tenure": inp.get("tenure", 0),
                "contract": inp.get("Contract", "Month-to-month"),
                "created_at": r.created_at.isoformat() if r.created_at else "",
            }
        )

    return {
        "page": page,
        "page_size": page_size,
        "total_records": total_count,
        "total_pages": (total_count + page_size - 1) // page_size if total_count > 0 else 0,
        "predictions": items,
    }


@router.get("/predictions/export/csv")
def export_predictions_csv(db: Session = Depends(get_db)):
    records = db.query(PredictionRecord).order_by(PredictionRecord.created_at.desc()).all()

    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(
        [
            "Prediction ID",
            "Customer ID",
            "Predicted Churn",
            "Probability (%)",
            "Risk Level",
            "Tenure",
            "Contract",
            "Monthly Charges",
            "Total Charges",
            "Created At",
        ]
    )

    for r in records:
        try:
            inp = json.loads(r.input_data)
        except Exception:
            inp = {}
        writer.writerow(
            [
                r.id,
                r.customer_id,
                "Yes" if r.predicted_churn == 1 else "No",
                round(r.churn_probability * 100, 2),
                r.risk_level,
                inp.get("tenure", ""),
                inp.get("Contract", ""),
                inp.get("MonthlyCharges", ""),
                inp.get("TotalCharges", ""),
                r.created_at.isoformat() if r.created_at else "",
            ]
        )

    return Response(
        content=stream.getvalue().encode("utf-8"),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=prediction_history.csv"},
    )


@router.get("/predictions/{prediction_id}")
def get_prediction_detail(prediction_id: str, db: Session = Depends(get_db)):
    rec = db.query(PredictionRecord).filter(PredictionRecord.id == prediction_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Prediction record not found")

    inp = json.loads(rec.input_data)
    factors = json.loads(rec.key_factors) if rec.key_factors else []
    actions = json.loads(rec.retention_actions) if rec.retention_actions else []

    return {
        "id": rec.id,
        "customer_id": rec.customer_id,
        "predicted_churn": rec.predicted_churn,
        "predicted_label": "Likely to Churn" if rec.predicted_churn == 1 else "Unlikely to Churn",
        "churn_probability": rec.churn_probability,
        "churn_percentage": round(rec.churn_probability * 100, 1),
        "risk_level": rec.risk_level,
        "model_name": "Logistic Regression (Scaled + SMOTE)",
        "model_version": rec.model_version,
        "key_factors": factors,
        "retention_actions": actions,
        "customer_summary": inp,
        "created_at": rec.created_at.isoformat() if rec.created_at else "",
    }


@router.delete("/predictions/{prediction_id}")
def delete_prediction(
    prediction_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user_optional),
):
    # Authorization: Only Admins can permanently purge audit records
    if not current_user or not hasattr(current_user, "role") or current_user.role.lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied: only signed-in Admin accounts can delete prediction history.",
        )

    rec = db.query(PredictionRecord).filter(PredictionRecord.id == prediction_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Prediction record not found")
    db.delete(rec)
    db.commit()
    return {"status": "success", "message": f"Prediction {prediction_id} deleted successfully"}
