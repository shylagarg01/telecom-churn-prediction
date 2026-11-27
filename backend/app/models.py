import datetime
import uuid
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text
from .database import Base


class UserRecord(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(300), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(20), default="ANALYST", nullable=False)  # SUPER_ADMIN, ADMIN, ANALYST, VIEWER
    is_active = Column(Boolean, default=True, nullable=False)
    must_change_password = Column(Boolean, default=False, nullable=False)
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class PredictionRecord(Base):
    __tablename__ = "predictions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = Column(String(50), nullable=True, index=True)
    input_data = Column(Text, nullable=False)  # JSON serialized customer features
    predicted_churn = Column(Integer, nullable=False)  # 0 or 1
    churn_probability = Column(Float, nullable=False)  # 0.0 - 1.0
    risk_level = Column(String(20), nullable=False, index=True)  # Low, Medium, High
    key_factors = Column(Text, nullable=True)  # JSON serialized contributing factors
    retention_actions = Column(Text, nullable=True)  # JSON serialized action recommendations
    model_version = Column(String(50), default="Logistic Regression (Scaled + SMOTE) v1.0")
    created_by = Column(String(100), nullable=True, default="System")
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)


class ModelMetadataRecord(Base):
    __tablename__ = "model_metadata"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    algorithm = Column(String(50), nullable=False)
    technique = Column(String(100), nullable=False)
    accuracy = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    f1_score = Column(Float, nullable=False)
    roc_auc = Column(Float, nullable=False)
    confusion_matrix = Column(Text, nullable=False)  # JSON serialized 2x2 matrix
    is_selected = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
