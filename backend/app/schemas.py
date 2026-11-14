from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, field_validator


class CustomerInputSchema(BaseModel):
    # Personal Information
    gender: str = Field(..., description="Customer gender: 'Male' or 'Female'")
    SeniorCitizen: int = Field(..., ge=0, le=1, description="1 if senior citizen, 0 otherwise")
    Partner: str = Field(..., description="'Yes' or 'No'")
    Dependents: str = Field(..., description="'Yes' or 'No'")

    # Account Information
    tenure: int = Field(..., ge=0, le=100, description="Months customer has stayed with company")
    Contract: str = Field(..., description="'Month-to-month', 'One year', or 'Two year'")
    PaperlessBilling: str = Field(..., description="'Yes' or 'No'")
    PaymentMethod: str = Field(
        ...,
        description="'Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'",
    )

    # Services
    PhoneService: str = Field(..., description="'Yes' or 'No'")
    MultipleLines: str = Field(..., description="'Yes', 'No', or 'No phone service'")
    InternetService: str = Field(..., description="'DSL', 'Fiber optic', or 'No'")
    OnlineSecurity: str = Field(..., description="'Yes', 'No', or 'No internet service'")
    OnlineBackup: str = Field(..., description="'Yes', 'No', or 'No internet service'")
    DeviceProtection: str = Field(..., description="'Yes', 'No', or 'No internet service'")
    TechSupport: str = Field(..., description="'Yes', 'No', or 'No internet service'")
    StreamingTV: str = Field(..., description="'Yes', 'No', or 'No internet service'")
    StreamingMovies: str = Field(..., description="'Yes', 'No', or 'No internet service'")

    # Billing
    MonthlyCharges: float = Field(..., ge=0.0, description="Monthly recurring charge amount")
    TotalCharges: Optional[float] = Field(None, ge=0.0, description="Total accumulated charge amount")

    customerID: Optional[str] = Field(None, description="Optional custom customer identifier")

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, v: str) -> str:
        if v.title() not in ["Male", "Female"]:
            raise ValueError("gender must be 'Male' or 'Female'")
        return v.title()

    @field_validator("Contract")
    @classmethod
    def validate_contract(cls, v: str) -> str:
        valid = ["Month-to-month", "One year", "Two year"]
        for opt in valid:
            if opt.lower() == v.strip().lower():
                return opt
        raise ValueError(f"Contract must be one of {valid}")

    @field_validator("InternetService")
    @classmethod
    def validate_internet(cls, v: str) -> str:
        valid = ["DSL", "Fiber optic", "No"]
        for opt in valid:
            if opt.lower() == v.strip().lower():
                return opt
        raise ValueError(f"InternetService must be one of {valid}")


class KeyFactor(BaseModel):
    feature: str
    display_name: str
    impact: str  # "Increases Risk" or "Protective Factor"
    coefficient: float
    description: str


class PredictionResponseSchema(BaseModel):
    id: str
    customer_id: Optional[str]
    predicted_churn: int
    predicted_label: str  # "Likely to Churn" or "Unlikely to Churn"
    churn_probability: float  # Percentage 0.0 - 100.0 or float 0-1
    churn_percentage: float  # 0.0 - 100.0
    risk_level: str  # "Low", "Medium", "High"
    model_name: str
    model_version: str
    key_factors: List[KeyFactor]
    retention_actions: List[str]
    customer_summary: Dict[str, Any]
    created_at: str


class PredictionListItemSchema(BaseModel):
    id: str
    customer_id: Optional[str]
    predicted_churn: int
    predicted_label: str
    churn_probability: float
    risk_level: str
    monthly_charges: float
    tenure: int
    contract: str
    created_at: str


class DashboardSummarySchema(BaseModel):
    total_customers: int
    churned_customers: int
    active_customers: int
    overall_churn_rate: float
    average_monthly_charges: float
    high_risk_customers_count: int
    monthly_revenue_at_risk: float
    avg_tenure_months: float


class ChartDataPoint(BaseModel):
    category: str
    total: int
    churned: int
    active: int
    churn_rate: float


class ModelMetricSchema(BaseModel):
    id: str
    name: str
    algorithm: str
    technique: str
    accuracy: float
    recall: float
    precision: float
    f1_score: float
    roc_auc: float
    confusion_matrix: List[List[int]]
    is_selected: bool
    notes: Optional[str] = ""


class WhatIfRequestSchema(BaseModel):
    customer: CustomerInputSchema
    modifications: Dict[str, Any]


class WhatIfResponseSchema(BaseModel):
    original_probability: float
    original_risk: str
    new_probability: float
    new_risk: str
    delta_percentage: float
    impact_description: str
