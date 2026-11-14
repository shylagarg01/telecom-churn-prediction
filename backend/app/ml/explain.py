import json
import os
from ..config import settings
from .predictor import predictor


class ExplainabilityEngine:
    def __init__(self):
        self.artifacts_dir = settings.ARTIFACTS_DIR
        self._feature_importance = None

    def get_feature_importance(self):
        if self._feature_importance is None:
            feat_path = os.path.join(self.artifacts_dir, "feature_importance.json")
            if os.path.exists(feat_path):
                with open(feat_path, "r", encoding="utf-8") as f:
                    self._feature_importance = json.load(f)
            else:
                self._feature_importance = []
        return self._feature_importance

    def simulate_what_if(self, base_customer: dict, modifications: dict) -> dict:
        # Base prediction
        base_res = predictor.predict(base_customer)
        base_prob = base_res["churn_percentage"]
        base_risk = base_res["risk_level"]

        # Modified customer
        mod_customer = base_customer.copy()
        mod_customer.update(modifications)

        mod_res = predictor.predict(mod_customer)
        mod_prob = mod_res["churn_percentage"]
        mod_risk = mod_res["risk_level"]

        delta = round(mod_prob - base_prob, 1)

        if delta < 0:
            desc = f"Risk decreases by {abs(delta)}% (from {base_prob}% to {mod_prob}%). Retention probability significantly improved!"
        elif delta > 0:
            desc = f"Risk increases by {delta}% (from {base_prob}% to {mod_prob}%). Customer becomes more vulnerable to churn."
        else:
            desc = "No net change in estimated churn risk probability."

        return {
            "original_probability": base_prob,
            "original_risk": base_risk,
            "new_probability": mod_prob,
            "new_risk": mod_risk,
            "delta_percentage": delta,
            "impact_description": desc,
            "modified_features": modifications,
        }


explainability_engine = ExplainabilityEngine()
