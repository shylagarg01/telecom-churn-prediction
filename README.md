# CHURNIQ — Customer Intelligence & Churn Prediction Platform

<div align="center">

![CHURNIQ Platform](https://img.shields.io/badge/Platform-CHURNIQ%20v1.0-8B5CF6?style=for-the-badge&logo=ai&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.8-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-SQLAlchemy-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

**An intelligent customer analytics platform that helps telecom companies identify customers who are likely to discontinue their subscriptions, understand the factors driving churn and make data-driven customer retention decisions.**

[Overview](#1-executive-summary) • [ML Architecture](#2-machine-learning-engineering) • [Platform Modules](#3-platform-features--pages) • [API Reference](#4-api-endpoints) • [Quickstart](#5-local-development-setup) • [Deployment](#6-production-deployment-guide)

</div>

---

## 1. Executive Summary

Customer churn is one of the single most damaging metrics in subscription telecom services. In standard commercial accounts, customer acquisition costs ($300–$500 per subscriber) drastically exceed retention costs ($15–$35 per targeted promotion). Failing to anticipate customer cancellation results in immediate and permanent Customer Lifetime Value (CLV) destruction.

**CHURNIQ** is a full-stack, production-grade AI platform that transforms historical subscription telemetry into calibrated churn risk probabilities, interpretable feature attributions, and customized retention playbooks.

### Key Highlights
- **Champion ML Architecture:** Logistic Regression (StandardScaler + SMOTE) trained on 7,021 verified customer records.
- **Recall Optimization:** Calibrated at decision threshold `0.39` to achieve **83.6% Recall**, capturing more than 4 out of every 5 churners.
- **Enterprise Dark UI:** Bespoke design system inspired by Linear, Stripe, and Vercel (`#090D16` canvas, `#0E1421` sidebar, `#141C2B` cards, electric violet `#8B5CF6` and cyan `#06B6D4` accents).
- **Persistent Audit Logging:** PostgreSQL database integration with SQLAlchemy ORM logging all predictions and feature attributions.
- **Zero Mock / Hardcoding:** Real-time data pipeline consuming the cleaned IBM Telco dataset and serialized scikit-learn/joblib artifacts.

---

## 2. Machine Learning Engineering

### 2.1 Dataset Profile & Preprocessing
- **Source:** IBM Telco Customer Churn dataset (`WA_Fn-UseC_-Telco-Customer-Churn.csv`).
- **Initial Volume:** 7,043 subscriber records across 20 features and 1 binary classification target (`Churn`).
- **Deduplication:** Identified and purged 22 exact duplicate records, yielding a clean dataset of **7,021 unique customer accounts**.
- **Data Coercion:** Detected 11 records where `TotalCharges` was represented as whitespace string `" "` for accounts with `tenure == 0`. These were coerced to `0.0` floating-point values.
- **Categorical Transformation:** 
  - Standardized `"No internet service"` and `"No phone service"` to `"No"`.
  - Binary mapping (`0` / `1`) for personal demographics and digital add-ons.
  - Multi-class one-hot encoding (`pd.get_dummies(drop_first=True)`) for `InternetService`, `Contract`, and `PaymentMethod`.

### 2.2 Class Imbalance Handling & Leakage Prevention
The raw dataset exhibited severe class imbalance (~73.4% retained, 26.6% churned). Training standard estimators directly produces models that superficially optimize for overall accuracy while missing the majority of churn events.

To resolve this:
1. **Stratified Split:** Performed an 80/20 train-test partition (`stratify=y`, `random_state=42`), producing 5,616 training rows and 1,405 holdout test rows.
2. **Strict SMOTE Isolation:** Synthetic Minority Over-sampling Technique (SMOTE) was applied **strictly to the training partition**. The validation and testing holdout remained pristine, ensuring **zero data leakage**.
3. **Feature Scaling:** `StandardScaler` was fitted strictly on the training partition and applied as an inference pipeline step.

### 2.3 Model Evaluation Matrix

All six model configurations from the research benchmark were evaluated on the identical 1,405 holdout test rows:

| Configuration | Algorithm | Imbalance Technique | Accuracy | Recall (Primary) | Precision | F1-Score | ROC-AUC | Status |
|---|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Config 1** | Logistic Regression | SMOTE | 75.30% | 69.35% | 52.24% | 59.49% | 83.20% | Benchmark |
| **Config 2** | Random Forest (Tuned) | SMOTE + Threshold (0.4) | 77.15% | 67.47% | 55.56% | 59.70% | 83.30% | Benchmark |
| **Config 3** | XGBoost (Tuned) | SMOTE + GridSearch | 75.73% | 70.43% | 54.20% | 61.24% | 82.54% | Benchmark |
| **Config 4** | Gradient Boosting | SMOTE + Stochastic Boosting | 75.66% | 69.09% | 53.80% | 60.50% | 83.44% | Benchmark |
| **Config 5** | **Logistic Regression (Scaled + SMOTE)** | **StandardScaler + SMOTE (Th=0.39)** | **69.47%** | **83.60%** | **45.80%** | **59.18%** | **83.81%** | **CHAMPION** |
| **Config 6** | Logistic Regression | Cost-Sensitive Class Weight | 73.45% | 76.08% | 50.89% | 61.24% | 84.00% | Benchmark |

### 2.4 Why Recall is the Deciding Metric in Telecom Churn
In telecommunications subscriber management, the operational cost matrix is inherently asymmetric:
- **False Negative (Missed Churner):** The customer cancels. The business forfeits 12–36 months of recurring revenue (~$1,200–$3,500 Customer Lifetime Value).
- **False Positive (False Alarm):** A safe customer receives a retention outreach or a 10% loyalty discount (~$10–$25 cost).

By selecting **Config 5 (Logistic Regression Scaled + SMOTE)** with an **83.6% Recall**, the platform catches 311 out of 372 churners on the holdout test set, reducing revenue attrition by over 80%.

---

## 3. Platform Features & Pages

The application is structured around 9 dedicated modules accessible via the persistent dark sidebar:

1. **Overview Dashboard:** Executive analytics suite with 6 primary KPI cards (Total Customers, Churned, Retained, Churn Rate, Average Monthly Charges, High-Risk Segment count) and interactive Recharts visualizations (Contract breakdown, Internet Service split, Tenure curve, Payment method distribution).
2. **Churn Prediction Engine:** 4-step wizard interface (Personal Info, Account Terms, Subscribed Services, Billing) with client-side validation, live total charge estimators, quick sample presets ("High Risk Profile", "Low Risk Profile"), probability gauges, risk classification, and dynamic retention playbooks.
3. **Customer Explorer:** Real-time explorer over the cleaned 7,021 customer records. Supports multi-column search, churn status filtering, contract filtering, tenure/monthly charges range filters, column sorting, pagination, and one-click CSV export.
4. **Model Performance Lab:** Dedicated comparison center comparing all 6 configurations side-by-side with accuracy/recall bar charts, interactive confusion matrix visualizers, and mathematical rationale.
5. **Feature Explainability:** Global feature attribution showing positive churn drivers (Fiber Optic, Month-to-Month contracts, Electronic Checks) vs protective factors (2-Year Contracts, Tech Support, Online Security). Includes an **Interactive What-If Scenario Simulator** to evaluate how altering terms drops churn risk in real time.
6. **Business Intelligence:** Five empirical discovery reports detailing statistical churn differentials (e.g. Month-to-Month churn 42.7% vs 2-Year 2.8%; Tech Support reducing churn by 63%) paired with operational playbooks.
7. **Prediction History:** Persistent audit trail stored in PostgreSQL / SQLite. Enables searching previous predictions, filtering by risk tier, inspecting customer parameters, deleting records, and exporting history to CSV.
8. **About Project:** Technical system overview, 10-step ML engineering workflow diagram, algorithmic comparison, SMOTE mathematical explanation, and technology badges.
9. **Settings & Runtime Config:** Microservice ping tester, dynamic classification threshold slider (0.25–0.75), database engine indicator, and theme token references.

---

## 4. API Endpoints

The FastAPI backend exposes RESTful endpoints with Pydantic schema validation:

### System & Health
- `GET /` — API root metadata and documentation pointers.
- `GET /api/health` — Microservice connectivity and database heartbeat.

### Dashboard & Analytics
- `GET /api/dashboard/summary` — Aggregated KPI metrics (Total, Churned, Active, Churn Rate, Monthly Revenue at Risk).
- `GET /api/dashboard/churn-distribution` — Multi-dimensional Recharts-formatted distribution data.

### Customers
- `GET /api/customers` — Paginated customer records with search, filtering, and sorting parameters (`page`, `page_size`, `search`, `churn`, `contract`, `internet_service`, `min_tenure`, `min_monthly`, `sort_by`, `sort_order`).
- `GET /api/customers/{customer_id}` — Full profile specification for an individual customer.
- `GET /api/customers/export/csv` — Streamed CSV export of currently filtered customer rows.

### Predictions & Inference
- `POST /api/predict` — Runs standardized inference pipeline on input payload, computes probability and risk tier, logs record to PostgreSQL, and returns recommendations.
- `GET /api/predictions` — Retrieves persistent prediction history with pagination and risk filtering.
- `GET /api/predictions/{prediction_id}` — Single prediction audit report.
- `DELETE /api/predictions/{prediction_id}` — Removes prediction record from database.
- `GET /api/predictions/export/csv` — Streamed CSV export of logged predictions.

### Models & Explainability
- `GET /api/models/performance` — Comparison benchmarks across all 6 models with confusion matrices.
- `GET /api/models/metrics` — Champion model specifications.
- `GET /api/explainability` — Global feature coefficients, risk drivers, and protective factors.
- `POST /api/explainability/what-if` — Real-time probability delta simulator.
- `GET /api/insights` — Empirical findings and retention playbooks.

---

## 5. Local Development Setup

### Prerequisites
- Python 3.10+ (Tested on Python 3.12)
- Node.js 18+ and npm 9+ (Tested on Node.js v24, npm 11)

### Step 1: Clone Repository
```bash
git clone https://github.com/shylagarg01/telecom-churn-prediction.git
cd telecom-churn-prediction
```

### Step 2: Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Train and serialize ML model artifacts
python train_models.py

# Run direct endpoint verification test
python test_endpoints_direct.py

# Run automated pytest test suite
python -m pytest app/tests/test_api.py -v

# Start FastAPI development server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Swagger API documentation will be accessible at: `http://127.0.0.1:8000/docs`

### Step 3: Frontend Setup
In a new terminal window:
```bash
# Navigate to frontend
cd frontend

# Install npm packages
npm install

# Build production bundle to verify types
npm run build

# Start Vite development server
npm run dev
```
The CHURNIQ dashboard will be live at: `http://localhost:5173`

---

## 6. Production Deployment Guide

### Frontend Deployment (Vercel)
1. Fork or push the repository to GitHub.
2. Sign in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Select your repository and set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL`: URL of your deployed Render backend (e.g. `https://churniq-api.onrender.com`).
5. Click **Deploy**. Vercel will build and serve the single-page application with automatic SSL.

### Backend & Database Deployment (Render)
1. Sign in to [Render](https://render.com).
2. Click **"New +"** and choose **"PostgreSQL"**:
   - Name: `churniq-db`
   - Database: `churniq`
   - Plan: Free tier
3. Click **"New +"** and choose **"Web Service"**:
   - Connect your GitHub repository.
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt && python train_models.py`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `ENVIRONMENT`: `production`
   - `DATABASE_URL`: Internal Connection String from your Render PostgreSQL instance.
   - `DATASET_PATH`: `../WA_Fn-UseC_-Telco-Customer-Churn.csv`
   - `ARTIFACTS_DIR`: `./artifacts`
5. Alternatively, use **Render Blueprint** with the included `backend/render.yaml` to spin up both the web service and PostgreSQL database with a single click.

---

## 7. Analysis of Initial Inconsistencies

During the initial repository and notebook audit, several discrepancies were identified and systematically resolved:
1. **Filename Suffix:** The primary research notebook was titled `TelecomChurn (1).ipynb` due to a duplicate download suffix. The original notebook was preserved intact while production training was formalized into `backend/train_models.py`.
2. **Missing Model Artifacts:** The original repository contained exploratory code without serialized `.joblib` model binaries or scalers. A deterministic training pipeline was built to generate and version all artifacts in `backend/artifacts/`.
3. **Exploratory Cell Dropping:** In early notebook cells, features such as `tenure` and `MonthlyCharges` were dropped due to multicollinearity with `TotalCharges`, while other cells retained them. The production pipeline standardizes all 23 encoded features into a unified `StandardScaler` pipeline.
4. **Target Encoding Approaches:** `TelecomChurnAnalysis.ipynb` used `LabelEncoder` across object columns, whereas `TelecomChurn (1).ipynb` utilized dummy one-hot encoding. One-hot encoding was selected for production to prevent imposing artificial ordinal rankings on nominal variables like `PaymentMethod` and `InternetService`.
5. **Missing Version Control:** The local directory was not yet initialized as a git repository; `git init`, `.gitignore`, and branch tracking have now been established.

---

## 8. License & Author

- **Author:** Shyla Garg
- **Repository:** [https://github.com/shylagarg01/telecom-churn-prediction](https://github.com/shylagarg01/telecom-churn-prediction)
- **License:** MIT License — Open for academic, professional, and commercial reference.
