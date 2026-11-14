import os
import joblib
import numpy as np
import pandas as pd
from ..config import settings


class Preprocessor:
    def __init__(self):
        self.artifacts_dir = settings.ARTIFACTS_DIR
        self.scaler = None
        self.config = None
        self._load()

    def _load(self):
        scaler_path = os.path.join(self.artifacts_dir, "scaler.joblib")
        config_path = os.path.join(self.artifacts_dir, "preprocessor_config.joblib")

        if os.path.exists(scaler_path) and os.path.exists(config_path):
            self.scaler = joblib.load(scaler_path)
            self.config = joblib.load(config_path)
        else:
            print("Warning: Preprocessor artifacts not found at:", self.artifacts_dir)

    def preprocess_dict(self, data: dict) -> pd.DataFrame:
        """
        Transforms a single raw customer dictionary into the exact 23-feature vector
        expected by the trained models.
        """
        if self.config is None:
            self._load()

        row = data.copy()

        # Handle TotalCharges fallback if 0 or None
        tenure = float(row.get("tenure", 0))
        monthly = float(row.get("MonthlyCharges", 0.0))
        total = row.get("TotalCharges")
        if total is None or float(total) <= 0:
            row["TotalCharges"] = round(tenure * monthly, 2)
        else:
            row["TotalCharges"] = float(total)

        row["MonthlyCharges"] = monthly
        row["tenure"] = int(tenure)
        row["SeniorCitizen"] = int(row.get("SeniorCitizen", 0))

        # Binary normalization
        service_cols = [
            "OnlineSecurity",
            "OnlineBackup",
            "DeviceProtection",
            "TechSupport",
            "StreamingTV",
            "StreamingMovies",
        ]
        for col in service_cols:
            val = str(row.get(col, "No"))
            if val == "No internet service":
                val = "No"
            row[col] = 1 if val.lower() == "yes" else 0

        multi_lines = str(row.get("MultipleLines", "No"))
        if multi_lines == "No phone service":
            multi_lines = "No"
        row["MultipleLines"] = 1 if multi_lines.lower() == "yes" else 0

        for col in ["Partner", "Dependents", "PhoneService", "PaperlessBilling"]:
            row[col] = 1 if str(row.get(col, "No")).lower() == "yes" else 0

        gender_str = str(row.get("gender", "Male")).lower()
        row["gender"] = 1 if gender_str == "male" else 0

        # One-hot encoding for multi_cols: InternetService, Contract, PaymentMethod
        # Expected one-hot columns:
        # InternetService_Fiber_optic, InternetService_No
        # Contract_One_year, Contract_Two_year
        # PaymentMethod_Credit_card_(automatic), PaymentMethod_Electronic_check, PaymentMethod_Mailed_check
        internet = str(row.get("InternetService", "DSL"))
        row["InternetService_Fiber_optic"] = 1 if internet.lower() == "fiber optic" else 0
        row["InternetService_No"] = 1 if internet.lower() == "no" else 0

        contract = str(row.get("Contract", "Month-to-month"))
        row["Contract_One_year"] = 1 if contract.lower() == "one year" else 0
        row["Contract_Two_year"] = 1 if contract.lower() == "two year" else 0

        pm = str(row.get("PaymentMethod", "Electronic check"))
        row["PaymentMethod_Credit_card_(automatic)"] = (
            1 if "credit card" in pm.lower() else 0
        )
        row["PaymentMethod_Electronic_check"] = (
            1 if "electronic check" in pm.lower() else 0
        )
        row["PaymentMethod_Mailed_check"] = 1 if "mailed check" in pm.lower() else 0

        # Assemble in exact training column order
        feature_cols = self.config.get("feature_cols", [])
        vector = {}
        for col in feature_cols:
            vector[col] = row.get(col, 0)

        df_vector = pd.DataFrame([vector])
        return df_vector

    def scale_features(self, df_features: pd.DataFrame) -> np.ndarray:
        if self.scaler is None:
            self._load()
        return self.scaler.transform(df_features)


preprocessor = Preprocessor()
