import os
import joblib
import numpy as np
from ..config import settings
from .preprocessor import preprocessor


class ChurnPredictor:
    def __init__(self):
        self.artifacts_dir = settings.ARTIFACTS_DIR
        self.model = None
        self.feature_importance = []
        self._load()

    def _load(self):
        model_path = os.path.join(self.artifacts_dir, "churn_model.joblib")
        if os.path.exists(model_path):
            self.model = joblib.load(model_path)
        else:
            print("Warning: Model artifact not found at:", model_path)

        feat_path = os.path.join(self.artifacts_dir, "feature_importance.json")
        if os.path.exists(feat_path):
            import json

            with open(feat_path, "r", encoding="utf-8") as f:
                self.feature_importance = json.load(f)

    def predict(self, raw_input: dict) -> dict:
        if self.model is None:
            self._load()

        # 1. Preprocess & Scale
        df_features = preprocessor.preprocess_dict(raw_input)
        scaled_features = preprocessor.scale_features(df_features)

        # 2. Probability & Class
        proba = float(self.model.predict_proba(scaled_features)[0, 1])
        decision_threshold = float((preprocessor.config or {}).get("decision_threshold", 0.39))
        predicted_churn = 1 if proba >= decision_threshold else 0

        # 3. Risk Level
        churn_pct = round(proba * 100, 1)
        if churn_pct >= 60.0:
            risk_level = "High"
        elif churn_pct >= 35.0:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        # 4. Local Contributing Factors
        # Using feature normalized value * coefficient (log-odds contribution)
        coefficients = self.model.coef_[0]
        feature_cols = preprocessor.config.get("feature_cols", [])
        scaled_row = scaled_features[0]

        contributions = []
        for i, col in enumerate(feature_cols):
            coef = coefficients[i]
            val = scaled_row[i]
            contrib = float(coef * val)
            contributions.append(
                {
                    "feature": col,
                    "display_name": col.replace("_", " ").title(),
                    "impact": "Increases Risk" if contrib > 0 else "Protective Factor",
                    "contribution": round(contrib, 3),
                    "abs_contribution": abs(contrib),
                    "coefficient": round(float(coef), 3),
                }
            )

        contributions.sort(key=lambda x: x["abs_contribution"], reverse=True)
        top_factors = []
        for f in contributions[:5]:
            desc = self._get_factor_description(f["feature"], raw_input, f["impact"])
            top_factors.append(
                {
                    "feature": f["feature"],
                    "display_name": f["display_name"],
                    "impact": f["impact"],
                    "coefficient": f["coefficient"],
                    "description": desc,
                }
            )

        # 5. Tailored Retention Actions
        retention_actions = self._generate_retention_actions(raw_input, proba, top_factors)

        return {
            "predicted_churn": predicted_churn,
            "predicted_label": "Likely to Churn" if predicted_churn == 1 else "Unlikely to Churn",
            "churn_probability": round(proba, 4),
            "churn_percentage": churn_pct,
            "risk_level": risk_level,
            "model_name": "Logistic Regression (Scaled + SMOTE)",
            "model_version": "v1.0 (Production Recall Champion)",
            "key_factors": top_factors,
            "retention_actions": retention_actions,
            "customer_summary": {
                "gender": raw_input.get("gender"),
                "tenure_months": int(raw_input.get("tenure", 0)),
                "contract": raw_input.get("Contract"),
                "internet_service": raw_input.get("InternetService"),
                "monthly_charges": float(raw_input.get("MonthlyCharges", 0.0)),
                "total_charges": float(raw_input.get("TotalCharges", 0.0) or 0.0),
                "payment_method": raw_input.get("PaymentMethod"),
                "tech_support": raw_input.get("TechSupport"),
                "online_security": raw_input.get("OnlineSecurity"),
            },
        }

    def _get_factor_description(self, feature: str, raw_input: dict, impact: str) -> str:
        if "Contract" in feature:
            contract = raw_input.get("Contract", "Month-to-month")
            if contract == "Month-to-month":
                return "Month-to-month flexibility significantly elevates churn hazard compared to multi-year commitments."
            return f"{contract} contract provides significant customer loyalty and stability."
        elif "tenure" in feature:
            t = int(raw_input.get("tenure", 0))
            if t < 12:
                return f"Short tenure ({t} months) places customer in the highest early-attrition vulnerability window."
            return f"Established tenure ({t} months) indicates high customer stickiness and product adoption."
        elif "InternetService_Fiber_optic" in feature:
            return "Fiber optic broadband customers experience higher churn rates when value/support expectations are unmet."
        elif "InternetService_No" in feature:
            return "Phone-only customers with no internet show lower churn rates due to stable, basic communication needs."
        elif "PaymentMethod_Electronic_check" in feature:
            return "Manual electronic check payments exhibit 2.5x higher churn compared to automated bank and card debits."
        elif "TechSupport" in feature:
            ts = raw_input.get("TechSupport", "No")
            if ts == "No":
                return "Absence of Tech Support increases user frustration when experiencing network or hardware issues."
            return "Enrolled in Tech Support, which serves as a powerful retention anchor."
        elif "OnlineSecurity" in feature:
            os_val = raw_input.get("OnlineSecurity", "No")
            if os_val == "No":
                return "Lack of Online Security bundle increases customer inclination to evaluate competitor promotions."
            return "Active Online Security subscription strongly correlates with higher customer retention."
        elif "MonthlyCharges" in feature:
            mc = float(raw_input.get("MonthlyCharges", 0))
            if mc > 70:
                return f"High monthly billing (${mc:.2f}/mo) increases customer price sensitivity."
            return f"Moderate monthly bill (${mc:.2f}/mo) maintains healthy perceived cost-benefit value."
        elif "PaperlessBilling" in feature:
            return "Paperless billing customers interact primarily through digital notifications, where competitor ads are prominent."
        return f"{feature.replace('_', ' ')} contributes meaningfully to overall churn risk calculation."

    def _generate_retention_actions(
        self, raw_input: dict, proba: float, top_factors: list
    ) -> list:
        actions = []
        contract = raw_input.get("Contract", "")
        tenure = int(raw_input.get("tenure", 0))
        monthly = float(raw_input.get("MonthlyCharges", 0.0))
        payment = raw_input.get("PaymentMethod", "")
        tech_support = raw_input.get("TechSupport", "No")
        security = raw_input.get("OnlineSecurity", "No")
        internet = raw_input.get("InternetService", "")

        # 1. Contract Conversion
        if contract == "Month-to-month":
            actions.append(
                "Propose Contract Upgrade: Offer 15% discount on a 12-month or 24-month contract transition."
            )

        # 2. Payment Autopay Incentive
        if "electronic check" in payment.lower():
            actions.append(
                "Incentivize Autopay: Provide a one-time $25 bill credit or $5/month discount for switching to automated Credit Card/Bank debit."
            )

        # 3. Add-on Support & Security Bundle
        if internet == "Fiber optic" and (tech_support == "No" or security == "No"):
            actions.append(
                "Free Care Package: Bundle complimentary Tech Support & CyberShield Security for 6 months to improve satisfaction."
            )

        # 4. Early Tenure Onboarding
        if tenure <= 6:
            actions.append(
                "VIP Onboarding Check-in: Schedule a proactive customer success call to verify network speed and resolve early setup questions."
            )

        # 5. Price Sensitivity Management
        if monthly > 80.0:
            actions.append(
                "Loyalty Value Audit: Conduct a personalized plan review to optimize add-ons, ensuring customer perceives high value per dollar."
            )

        # Fallback / General best practice
        if not actions:
            actions.append(
                "Maintain Proactive Engagement: Send quarterly customer satisfaction surveys and loyalty milestone rewards."
            )

        return actions[:4]


predictor = ChurnPredictor()
