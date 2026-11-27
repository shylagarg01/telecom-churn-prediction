import json
import os
import sys
import pytest

backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.api import auth, customers, dashboard, explainability, insights, models_info, predict, system_settings
from app.database import SessionLocal
from app.models import UserRecord
from app.main import health_check, root, seed_database_defaults
from app.schemas import CustomerInputSchema, WhatIfRequestSchema


@pytest.fixture
def db():
    seed_database_defaults()
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def test_root_and_health():
    r = root()
    assert r["app"] == "CHURNIQ"
    h = health_check()
    assert h["status"] == "healthy"
    assert h["database"] == "connected"


def test_dashboard_summary():
    data = dashboard.get_dashboard_summary()
    assert data["total_customers"] == 7021
    assert data["churned_customers"] > 1800
    assert data["overall_churn_rate"] > 25.0
    assert data["average_monthly_charges"] > 60.0


def test_dashboard_distribution():
    data = dashboard.get_churn_distributions()
    assert "churn_vs_active" in data
    assert len(data["churn_vs_active"]) == 2
    assert "by_contract" in data
    assert "by_internet" in data
    assert "by_tenure" in data


def test_customers_listing_and_filter():
    res = customers.list_customers(page=1, page_size=10, contract="Month-to-month")
    assert res["page"] == 1
    assert len(res["customers"]) == 10
    for c in res["customers"]:
        assert c["Contract"] == "Month-to-month"


def test_customers_search_and_detail():
    res = customers.list_customers(page=1, page_size=1)
    cust_id = res["customers"][0]["customerID"]

    detail = customers.get_customer_by_id(cust_id)
    assert detail["customerID"] == cust_id


def test_models_performance_and_metrics():
    perf = models_info.get_model_performance()
    assert len(perf["models"]) == 6
    assert perf["selected_model_id"] == "lr_scaled_smote"

    metrics = models_info.get_selected_model_metrics()
    assert metrics["is_selected"] is True
    assert metrics["recall"] >= 83.0


def test_explainability():
    exp = explainability.get_explainability()
    assert len(exp["global_feature_importance"]) > 15
    assert len(exp["churn_drivers"]) > 0
    assert len(exp["protective_factors"]) > 0


def test_business_insights():
    ins = insights.get_business_insights()
    assert ins["insights_count"] >= 5
    for f in ins["findings"]:
        assert "title" in f
        assert "statistic" in f
        assert "recommendation" in f


def test_predict_high_risk_and_delete(db):
    high_input = CustomerInputSchema(
        gender="Female",
        SeniorCitizen=0,
        Partner="No",
        Dependents="No",
        tenure=1,
        PhoneService="Yes",
        MultipleLines="No",
        InternetService="Fiber optic",
        OnlineSecurity="No",
        OnlineBackup="No",
        DeviceProtection="No",
        TechSupport="No",
        StreamingTV="Yes",
        StreamingMovies="Yes",
        Contract="Month-to-month",
        PaperlessBilling="Yes",
        PaymentMethod="Electronic check",
        MonthlyCharges=89.85,
        TotalCharges=89.85,
        customerID="TEST-PYTEST-001",
    )
    res = predict.create_prediction(high_input, db, current_user=None)
    assert res["predicted_churn"] == 1
    assert res["risk_level"] == "High"
    assert res["churn_percentage"] > 70.0
    assert len(res["key_factors"]) > 0
    assert len(res["retention_actions"]) > 0

    pred_id = res["id"]

    # Verify retrieval
    detail = predict.get_prediction_detail(pred_id, db)
    assert detail["id"] == pred_id

    # Verify deletion
    del_res = predict.delete_prediction(pred_id, db, current_user=db.query(UserRecord).filter_by(role="admin").first())
    assert del_res["status"] == "success"


def test_predict_low_risk(db):
    low_input = CustomerInputSchema(
        gender="Male",
        SeniorCitizen=0,
        Partner="Yes",
        Dependents="Yes",
        tenure=60,
        PhoneService="Yes",
        MultipleLines="Yes",
        InternetService="DSL",
        OnlineSecurity="Yes",
        OnlineBackup="Yes",
        DeviceProtection="Yes",
        TechSupport="Yes",
        StreamingTV="No",
        StreamingMovies="No",
        Contract="Two year",
        PaperlessBilling="No",
        PaymentMethod="Credit card (automatic)",
        MonthlyCharges=55.0,
        TotalCharges=3300.0,
    )
    res = predict.create_prediction(low_input, db, current_user=None)
    assert res["predicted_churn"] == 0
    assert res["risk_level"] == "Low"
    assert res["churn_percentage"] < 20.0


def test_what_if_simulation():
    req = WhatIfRequestSchema(
        customer=CustomerInputSchema(
            gender="Female",
            SeniorCitizen=0,
            Partner="No",
            Dependents="No",
            tenure=2,
            PhoneService="Yes",
            MultipleLines="No",
            InternetService="Fiber optic",
            OnlineSecurity="No",
            OnlineBackup="No",
            DeviceProtection="No",
            TechSupport="No",
            StreamingTV="Yes",
            StreamingMovies="Yes",
            Contract="Month-to-month",
            PaperlessBilling="Yes",
            PaymentMethod="Electronic check",
            MonthlyCharges=85.0,
            TotalCharges=170.0,
        ),
        modifications={
            "Contract": "Two year",
            "TechSupport": "Yes",
            "OnlineSecurity": "Yes",
        },
    )
    res = explainability.run_what_if_simulation(req)
    assert res["delta_percentage"] < 0
    assert res["new_probability"] < res["original_probability"]


def test_settings_threshold():
    current = system_settings.get_decision_threshold()
    assert "threshold" in current
    assert current["default_threshold"] == 0.39

    update_req = system_settings.ThresholdUpdateRequest(threshold=0.45)
    up_res = system_settings.update_decision_threshold(update_req, current_user=None)
    assert up_res["status"] == "success"
    assert up_res["threshold"] == 0.45

    # Verify updated
    check = system_settings.get_decision_threshold()
    assert check["threshold"] == 0.45

    # Revert back to calibrated 0.39
    revert_req = system_settings.ThresholdUpdateRequest(threshold=0.39)
    system_settings.update_decision_threshold(revert_req, current_user=None)
    assert system_settings.get_decision_threshold()["threshold"] == 0.39


def test_auth_extended(db):
    # Test forgot password
    forgot_res = auth.forgot_password(auth.ForgotPasswordRequest(email="analyst@churniq.io"), db)
    assert forgot_res["status"] == "success"
    token = forgot_res["reset_token"]
    assert token is not None

    # Test reset password
    reset_res = auth.reset_password(auth.ResetPasswordRequest(token=token, new_password="analystNewPass123"), db)
    assert reset_res["status"] == "success"

    # Verify login
    login_res = auth.login(auth.LoginRequest(email="analyst@churniq.io", password="analystNewPass123"), db)
    assert login_res["user"]["email"] == "analyst@churniq.io"

    # Change password back to analyst123
    analyst_user = db.query(UserRecord).filter_by(email="analyst@churniq.io").first()
    auth.change_password(auth.ChangePasswordRequest(current_password="analystNewPass123", new_password="analyst123"), current_user=analyst_user, db=db)


