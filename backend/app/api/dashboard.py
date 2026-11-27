import os
from functools import lru_cache
from typing import Any, Dict, List
from fastapi import APIRouter
import numpy as np
import pandas as pd
from ..config import settings

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@lru_cache(maxsize=1)
def load_clean_data() -> pd.DataFrame:
    csv_path = settings.DATASET_PATH
    if not os.path.exists(csv_path):
        candidates = [
            "WA_Fn-UseC_-Telco-Customer-Churn.csv",
            os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "WA_Fn-UseC_-Telco-Customer-Churn.csv"),
            os.path.join(os.getcwd(), "WA_Fn-UseC_-Telco-Customer-Churn.csv"),
            os.path.join(os.path.dirname(os.getcwd()), "WA_Fn-UseC_-Telco-Customer-Churn.csv"),
        ]
        for c in candidates:
            if os.path.exists(c):
                csv_path = c
                break
    df = pd.read_csv(csv_path)
    df.drop_duplicates(subset=[c for c in df.columns if c != "customerID"], inplace=True)
    df["TotalCharges"] = df["TotalCharges"].replace(" ", "0").astype(float)
    df["tenure"] = df["tenure"].astype(int)
    df["MonthlyCharges"] = df["MonthlyCharges"].astype(float)
    return df


@router.get("/summary")
def get_dashboard_summary():
    df = load_clean_data()
    total = len(df)
    churned = int((df["Churn"] == "Yes").sum())
    active = int((df["Churn"] == "No").sum())
    churn_rate = round((churned / total) * 100, 2)
    avg_monthly = round(float(df["MonthlyCharges"].mean()), 2)
    avg_tenure = round(float(df["tenure"].mean()), 1)

    # Churned monthly revenue at risk
    churned_df = df[df["Churn"] == "Yes"]
    revenue_at_risk = round(float(churned_df["MonthlyCharges"].sum()), 2)

    # Month-to-month fiber optic electronic check customers are highest risk
    high_risk_subset = df[
        (df["Contract"] == "Month-to-month")
        & (df["InternetService"] == "Fiber optic")
        & (df["tenure"] <= 12)
    ]
    high_risk_count = len(high_risk_subset)

    return {
        "total_customers": total,
        "churned_customers": churned,
        "active_customers": active,
        "overall_churn_rate": churn_rate,
        "average_monthly_charges": avg_monthly,
        "high_risk_customers_count": high_risk_count,
        "monthly_revenue_at_risk": revenue_at_risk,
        "avg_tenure_months": avg_tenure,
    }


@router.get("/churn-distribution")
def get_churn_distributions():
    df = load_clean_data()

    def agg_by_col(col_name: str) -> List[Dict[str, Any]]:
        results = []
        for val, group in df.groupby(col_name):
            tot = len(group)
            ch = int((group["Churn"] == "Yes").sum())
            act = tot - ch
            rate = round((ch / tot) * 100, 1)
            results.append(
                {
                    "category": str(val),
                    "total": tot,
                    "churned": ch,
                    "active": act,
                    "churn_rate": rate,
                }
            )
        return results

    # 1. Churn vs Active
    churn_vs_active = [
        {"name": "Retained Customers", "value": int((df["Churn"] == "No").sum()), "color": "#10B981"},
        {"name": "Churned Customers", "value": int((df["Churn"] == "Yes").sum()), "color": "#F43F5E"},
    ]

    # 2. By Contract
    by_contract = agg_by_col("Contract")

    # 3. By Internet Service
    by_internet = agg_by_col("InternetService")

    # 4. By Payment Method
    by_payment = agg_by_col("PaymentMethod")

    # 5. By Senior Citizen
    senior_df = df.copy()
    senior_df["SeniorStatus"] = senior_df["SeniorCitizen"].map({1: "Senior Citizen", 0: "Non-Senior"})
    by_senior = []
    for val, group in senior_df.groupby("SeniorStatus"):
        tot = len(group)
        ch = int((group["Churn"] == "Yes").sum())
        act = tot - ch
        rate = round((ch / tot) * 100, 1)
        by_senior.append(
            {"category": val, "total": tot, "churned": ch, "active": act, "churn_rate": rate}
        )

    # 6. By Tenure Groups
    bins = [0, 12, 24, 48, 72]
    labels = ["0-12 Months", "13-24 Months", "25-48 Months", "49-72 Months"]
    df_tenure = df.copy()
    df_tenure["TenureGroup"] = pd.cut(
        df_tenure["tenure"], bins=bins, labels=labels, include_lowest=True
    )
    by_tenure = []
    for val in labels:
        group = df_tenure[df_tenure["TenureGroup"] == val]
        tot = len(group)
        ch = int((group["Churn"] == "Yes").sum())
        act = tot - ch
        rate = round((ch / tot) * 100, 1) if tot > 0 else 0
        by_tenure.append(
            {"category": val, "total": tot, "churned": ch, "active": act, "churn_rate": rate}
        )

    # 7. Monthly Charges Distribution Bins
    mc_bins = [18, 35, 55, 75, 95, 120]
    mc_labels = ["$18-$35", "$35-$55", "$55-$75", "$75-$95", "$95-$120"]
    df_mc = df.copy()
    df_mc["ChargeGroup"] = pd.cut(
        df_mc["MonthlyCharges"], bins=mc_bins, labels=mc_labels, include_lowest=True
    )
    by_monthly_charges = []
    for val in mc_labels:
        group = df_mc[df_mc["ChargeGroup"] == val]
        tot = len(group)
        ch = int((group["Churn"] == "Yes").sum())
        act = tot - ch
        rate = round((ch / tot) * 100, 1) if tot > 0 else 0
        by_monthly_charges.append(
            {"category": val, "total": tot, "churned": ch, "active": act, "churn_rate": rate}
        )

    return {
        "churn_vs_active": churn_vs_active,
        "by_contract": by_contract,
        "by_internet": by_internet,
        "by_payment": by_payment,
        "by_senior": by_senior,
        "by_tenure": by_tenure,
        "by_monthly_charges": by_monthly_charges,
    }
