import sys
import os
sys.path.insert(0, os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app.api import dashboard, customers, predict, models_info, explainability, insights
from app.schemas import CustomerInputSchema, WhatIfRequestSchema

def test_all_endpoints_direct():
    db = SessionLocal()
    try:
        print("Testing 1. dashboard.get_dashboard_summary()...")
        summary = dashboard.get_dashboard_summary()
        print("  Summary:", summary["total_customers"], "customers, churn rate:", summary["overall_churn_rate"])
        assert summary["total_customers"] > 0
        assert "overall_churn_rate" in summary

        print("Testing 2. dashboard.get_churn_distributions()...")
        dist = dashboard.get_churn_distributions()
        print("  Distributions keys:", list(dist.keys()))
        assert "churn_vs_active" in dist

        print("Testing 3. customers.list_customers()...")
        cust_list = customers.list_customers(page=1, page_size=5)
        print("  Found customers:", len(cust_list["customers"]), "total:", cust_list["total_records"])
        assert len(cust_list["customers"]) == 5

        print("Testing 4. models_info.get_model_performance()...")
        perf = models_info.get_model_performance()
        print("  Performance models:", len(perf["models"]), "selected:", perf["selected_model_id"])
        assert len(perf["models"]) > 0

        print("Testing 5. explainability.get_explainability()...")
        exp = explainability.get_explainability()
        print("  Explainability drivers count:", len(exp["churn_drivers"]))
        assert len(exp["churn_drivers"]) > 0

        print("Testing 6. predict.create_prediction() - High Risk...")
        high_input = CustomerInputSchema(
            gender="Female", SeniorCitizen=0, Partner="No", Dependents="No",
            tenure=1, PhoneService="Yes", MultipleLines="No",
            InternetService="Fiber optic", OnlineSecurity="No", OnlineBackup="No",
            DeviceProtection="No", TechSupport="No", StreamingTV="Yes", StreamingMovies="Yes",
            Contract="Month-to-month", PaperlessBilling="Yes", PaymentMethod="Electronic check",
            MonthlyCharges=89.85, TotalCharges=89.85
        )
        res_high = predict.create_prediction(high_input, db, current_user=None)
        print(f"  Prediction: {res_high['predicted_label']} (Prob: {res_high['churn_percentage']}%, Risk: {res_high['risk_level']})")
        assert res_high["predicted_churn"] == 1

        print("Testing 7. predict.create_prediction() - Low Risk...")
        low_input = CustomerInputSchema(
            gender="Male", SeniorCitizen=0, Partner="Yes", Dependents="Yes",
            tenure=60, PhoneService="Yes", MultipleLines="Yes",
            InternetService="DSL", OnlineSecurity="Yes", OnlineBackup="Yes",
            DeviceProtection="Yes", TechSupport="Yes", StreamingTV="No", StreamingMovies="No",
            Contract="Two year", PaperlessBilling="No", PaymentMethod="Credit card (automatic)",
            MonthlyCharges=55.0, TotalCharges=3300.0
        )
        res_low = predict.create_prediction(low_input, db, current_user=None)
        print(f"  Prediction: {res_low['predicted_label']} (Prob: {res_low['churn_percentage']}%, Risk: {res_low['risk_level']})")
        assert res_low["predicted_churn"] == 0

        print("Testing 8. insights.get_business_insights()...")
        ins = insights.get_business_insights()
        print("  Business findings count:", ins["insights_count"])
        assert ins["insights_count"] > 0

        print("ALL API ENDPOINTS TESTED AND VERIFIED SUCCESSFULLY!")
    finally:
        db.close()


if __name__ == "__main__":
    test_all_endpoints_direct()
