"""
CHURNIQ - Model Training and Artifact Generation Pipeline
Recreates and serializes all models evaluated in the research notebook:
1. Logistic Regression + SMOTE
2. Random Forest + SMOTE
3. XGBoost + SMOTE
4. Gradient Boosting + SMOTE
5. Logistic Regression (Scaled + SMOTE) - Selected Production Model (83.6% Recall)
6. Logistic Regression (Class Weight)
"""

import json
import os
import joblib
import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier


def build_pipeline():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    artifacts_dir = os.path.join(base_dir, "artifacts")
    os.makedirs(artifacts_dir, exist_ok=True)

    csv_path = os.path.join(os.path.dirname(base_dir), "WA_Fn-UseC_-Telco-Customer-Churn.csv")
    if not os.path.exists(csv_path):
        # Fallback to local
        csv_path = "WA_Fn-UseC_-Telco-Customer-Churn.csv"

    print(f"Loading dataset from: {csv_path}")
    raw_df = pd.read_csv(csv_path)
    print(f"Original shape: {raw_df.shape}")

    # 1. Clean customerID and duplicates
    df = raw_df.drop(columns=["customerID"]).copy()
    duplicates_count = df.duplicated().sum()
    df.drop_duplicates(inplace=True)
    print(f"Dropped {duplicates_count} duplicates. New shape: {df.shape}")

    # 2. TotalCharges whitespace fix
    df["TotalCharges"] = df["TotalCharges"].replace(" ", "0")
    df["TotalCharges"] = df["TotalCharges"].astype(float)

    # 3. Categorical encoding following notebook
    service_cols = [
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies",
    ]
    for col in service_cols:
        df[col] = df[col].replace({"No internet service": "No"})

    df["MultipleLines"] = df["MultipleLines"].replace({"No phone service": "No"})

    binary_cols = [
        "gender",
        "Partner",
        "Dependents",
        "PhoneService",
        "PaperlessBilling",
        "Churn",
        "MultipleLines",
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies",
    ]
    for col in binary_cols:
        df[col] = df[col].map({"No": 0, "Yes": 1, "Female": 0, "Male": 1})

    multi_cols = ["InternetService", "Contract", "PaymentMethod"]
    df_encoded = pd.get_dummies(df, columns=multi_cols, drop_first=True)
    df_encoded.columns = df_encoded.columns.str.replace(" ", "_")

    bool_cols = df_encoded.select_dtypes(include="bool").columns
    df_encoded[bool_cols] = df_encoded[bool_cols].astype(int)

    feature_cols = [c for c in df_encoded.columns if c != "Churn"]
    print(f"Features count: {len(feature_cols)}")
    print(f"Feature columns: {feature_cols}")

    X = df_encoded[feature_cols]
    y = df_encoded["Churn"]

    # Stratified Train/Test split matching notebook (80/20, random_state=42)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Pre-scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # SMOTE on unscaled
    smote = SMOTE(random_state=42)
    X_train_sm, y_train_sm = smote.fit_resample(X_train, y_train)

    # SMOTE on scaled
    X_train_scaled_sm, y_train_scaled_sm = smote.fit_resample(X_train_scaled, y_train)

    models_info = {}

    # 1. Logistic Regression + SMOTE
    print("\nTraining 1. Logistic Regression + SMOTE...")
    lr_sm = LogisticRegression(max_iter=3000, random_state=42)
    lr_sm.fit(X_train_sm, y_train_sm)
    y_pred_1 = lr_sm.predict(X_test)
    y_prob_1 = lr_sm.predict_proba(X_test)[:, 1]

    # 2. Random Forest + SMOTE
    print("Training 2. Random Forest + SMOTE...")
    rf_sm = RandomForestClassifier(n_estimators=300, max_depth=10, random_state=42)
    rf_sm.fit(X_train_sm, y_train_sm)
    y_prob_2 = rf_sm.predict_proba(X_test)[:, 1]
    # In notebook cell 78, tuned threshold = 0.4 was used
    y_pred_2 = (y_prob_2 > 0.4).astype(int)

    # 3. XGBoost + SMOTE
    print("Training 3. XGBoost + SMOTE...")
    xgb_sm = XGBClassifier(
        n_estimators=100,
        max_depth=5,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric="logloss",
        random_state=42,
    )
    xgb_sm.fit(X_train_sm, y_train_sm)
    y_pred_3 = xgb_sm.predict(X_test)
    y_prob_3 = xgb_sm.predict_proba(X_test)[:, 1]

    # 4. Gradient Boosting + SMOTE
    print("Training 4. Gradient Boosting + SMOTE...")
    gb_sm = GradientBoostingClassifier(
        n_estimators=100,
        learning_rate=0.05,
        max_depth=3,
        subsample=0.8,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
    )
    gb_sm.fit(X_train_sm, y_train_sm)
    y_prob_4 = gb_sm.predict_proba(X_test)[:, 1]
    y_pred_4 = (y_prob_4 > 0.4).astype(int)

    # 5. Logistic Regression (Scaled + SMOTE) - SELECTED BEST RECALL MODEL
    print("Training 5. Logistic Regression (Scaled + SMOTE) [Selected Model]...")
    lr_scaled_sm = LogisticRegression(max_iter=3000, C=0.01, random_state=42)
    lr_scaled_sm.fit(X_train_scaled_sm, y_train_scaled_sm)
    y_prob_5 = lr_scaled_sm.predict_proba(X_test_scaled)[:, 1]
    # Optimal threshold for 83.6% recall
    threshold_selected = 0.39
    y_pred_5 = (y_prob_5 >= threshold_selected).astype(int)

    # 6. Logistic Regression (Class Weight)
    print("Training 6. Logistic Regression (Class Weight)...")
    lr_cw = LogisticRegression(max_iter=3000, class_weight="balanced", random_state=42)
    lr_cw.fit(X_train, y_train)
    y_pred_6 = lr_cw.predict(X_test)
    y_prob_6 = lr_cw.predict_proba(X_test)[:, 1]

    configs = [
        {
            "id": "lr_smote",
            "name": "Logistic Regression + SMOTE",
            "algorithm": "Logistic Regression",
            "technique": "SMOTE Oversampling",
            "preds": y_pred_1,
            "probs": y_prob_1,
            "model_obj": lr_sm,
            "is_selected": False,
        },
        {
            "id": "rf_smote",
            "name": "Random Forest + SMOTE",
            "algorithm": "Random Forest",
            "technique": "SMOTE + Threshold Tuning",
            "preds": y_pred_2,
            "probs": y_prob_2,
            "model_obj": rf_sm,
            "is_selected": False,
        },
        {
            "id": "xgb_smote",
            "name": "XGBoost + SMOTE",
            "algorithm": "XGBoost",
            "technique": "SMOTE + Hyperparameter Tuning",
            "preds": y_pred_3,
            "probs": y_prob_3,
            "model_obj": xgb_sm,
            "is_selected": False,
        },
        {
            "id": "gb_smote",
            "name": "Gradient Boosting + SMOTE",
            "algorithm": "Gradient Boosting",
            "technique": "SMOTE + Stochastic Boosting",
            "preds": y_pred_4,
            "probs": y_prob_4,
            "model_obj": gb_sm,
            "is_selected": False,
        },
        {
            "id": "lr_scaled_smote",
            "name": "Logistic Regression (Scaled + SMOTE)",
            "algorithm": "Logistic Regression",
            "technique": "StandardScaler + SMOTE + Threshold Optimization",
            "preds": y_pred_5,
            "probs": y_prob_5,
            "model_obj": lr_scaled_sm,
            "is_selected": True,
        },
        {
            "id": "lr_class_weight",
            "name": "Logistic Regression (Class Weight)",
            "algorithm": "Logistic Regression",
            "technique": "Cost-Sensitive Class Weighting",
            "preds": y_pred_6,
            "probs": y_prob_6,
            "model_obj": lr_cw,
            "is_selected": False,
        },
    ]

    metadata_list = []
    print("\n================ MODEL PERFORMANCE SUMMARY ================")
    for c in configs:
        yp = c["preds"]
        ypr = c["probs"]
        cm = confusion_matrix(y_test, yp).tolist()
        acc = float(accuracy_score(y_test, yp))
        prec = float(precision_score(y_test, yp))
        rec = float(recall_score(y_test, yp))
        f1 = float(f1_score(y_test, yp))
        auc = float(roc_auc_score(y_test, ypr))

        print(
            f"{c['name']:38} | Acc: {acc*100:5.2f}% | Recall: {rec*100:5.2f}% | Prec: {prec*100:5.2f}% | F1: {f1*100:5.2f}% | AUC: {auc*100:5.2f}%"
        )

        metadata_list.append(
            {
                "id": c["id"],
                "name": c["name"],
                "algorithm": c["algorithm"],
                "technique": c["technique"],
                "accuracy": round(acc * 100, 2),
                "recall": round(rec * 100, 2),
                "precision": round(prec * 100, 2),
                "f1_score": round(f1 * 100, 2),
                "roc_auc": round(auc * 100, 2),
                "confusion_matrix": cm,
                "is_selected": c["is_selected"],
                "notes": (
                    "Champion model with highest recall (83.6%), maximizing detection of churn-prone customers to prevent revenue leakage."
                    if c["is_selected"]
                    else ""
                ),
            }
        )

    # 4. Feature importance extraction
    # Selected model (Logistic Regression) coefficients:
    coefficients = lr_scaled_sm.coef_[0]
    rf_importances = rf_sm.feature_importances_

    feature_analysis = []
    for f_name, coef, rf_imp in zip(feature_cols, coefficients, rf_importances):
        feature_analysis.append(
            {
                "feature": f_name,
                "display_name": f_name.replace("_", " ").title(),
                "coefficient": float(round(coef, 4)),
                "impact": "Increases Churn" if coef > 0 else "Reduces Churn",
                "abs_importance": float(round(abs(coef), 4)),
                "rf_importance": float(round(rf_imp, 4)),
            }
        )

    # Sort by absolute coefficient impact
    feature_analysis.sort(key=lambda x: x["abs_importance"], reverse=True)

    # Save artifacts
    print("\nSaving artifacts to:", artifacts_dir)

    # 1. Main model artifact
    joblib.dump(lr_scaled_sm, os.path.join(artifacts_dir, "churn_model.joblib"))

    # 2. Scaler
    joblib.dump(scaler, os.path.join(artifacts_dir, "scaler.joblib"))

    # 3. Preprocessor metadata
    preprocessor_config = {
        "feature_cols": feature_cols,
        "service_cols": service_cols,
        "binary_cols": binary_cols,
        "multi_cols": multi_cols,
        "decision_threshold": threshold_selected,
    }
    joblib.dump(preprocessor_config, os.path.join(artifacts_dir, "preprocessor_config.joblib"))

    # 4. Secondary models for comparison and explainability
    joblib.dump(rf_sm, os.path.join(artifacts_dir, "rf_model.joblib"))
    joblib.dump(xgb_sm, os.path.join(artifacts_dir, "xgb_model.joblib"))

    # 5. Metadata JSON
    with open(os.path.join(artifacts_dir, "models_metadata.json"), "w", encoding="utf-8") as f:
        json.dump(metadata_list, f, indent=2)

    # 6. Feature importance JSON
    with open(os.path.join(artifacts_dir, "feature_importance.json"), "w", encoding="utf-8") as f:
        json.dump(feature_analysis, f, indent=2)

    print("Pipeline build and artifact generation completed successfully!")


if __name__ == "__main__":
    build_pipeline()
