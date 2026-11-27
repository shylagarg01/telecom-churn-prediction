# CHURNIQ — Customer Intelligence & Churn Prediction Platform

<div align="center">

![CHURNIQ Platform](https://img.shields.io/badge/Platform-CHURNIQ%20v2.4-6366F1?style=for-the-badge&logo=shield&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.8-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![Argon2id](https://img.shields.io/badge/Security-Argon2id%20%2B%20RBAC-8B5CF6?style=for-the-badge&logo=auth0&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20SQLite-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

**A production-ready Customer Intelligence & Churn Prediction platform that identifies subscribers at risk of attrition, reveals underlying behavioral risk drivers, and delivers targeted retention playbooks.**

[Overview](#1-executive-summary) • [ML Architecture](#2-machine-learning-engineering) • [Authentication & RBAC](#3-authentication-security--rbac) • [Platform Modules](#4-platform-features--pages) • [Admin Center](#5-admin-center--governance) • [API Reference](#6-api-endpoints) • [Quickstart](#7-local-development-setup) • [Deployment](#8-production-deployment-guide)

</div>

---

## 1. Executive Summary

Subscriber attrition is a critical threat to telecom unit economics. Customer acquisition costs ($300–$500 per subscriber) vastly exceed proactive retention incentives ($10–$25 per targeted playbook). Failing to detect imminent cancellations causes permanent revenue leakage and destroys Customer Lifetime Value (CLV).

**CHURNIQ** is an enterprise-grade platform engineered to turn historical telemetry into calibrated probability forecasts, standardized feature attributions, and actionable retention interventions.

### Key Highlights
- **Champion Machine Learning Model:** Calibrated Logistic Regression (StandardScaler + SMOTE) trained on 7,021 verified customer records.
- **Sensitivity Optimization:** Calibrated at decision cutoff `0.39` to achieve **83.6% Recall**, capturing more than 4 out of every 5 churn events.
- **Dual Theme Engine (Dark & Light):** Dark-mode-first aesthetic (deep charcoal `#0A0E17`, card surface `#111827`, border `#1E293B`, and electric indigo `#6366F1`) with an instant light mode toggle persisted in `localStorage`.
- **Argon2id Authentication & RBAC:** Full-page authentication with `SUPER_ADMIN`, `ADMIN`, `ANALYST`, and `VIEWER` roles enforced via backend FastAPI dependencies.
- **Dedicated Administration Center (`/admin`):** Complete user management, account activation/suspension, privilege escalation guardrails, prediction monitoring, and ML runtime diagnostics.
- **Automated Idempotent Bootstrapping:** Automatic database provisioning on microservice startup with mandatory password change on first administrator login.

---

## 2. Machine Learning Engineering

### 2.1 Dataset Profile & Preprocessing
- **Source:** IBM Telco Customer Churn dataset (`WA_Fn-UseC_-Telco-Customer-Churn.csv`).
- **Initial Volume:** 7,043 subscriber records across 20 features and 1 binary classification target (`Churn`).
- **Deduplication:** Identified and purged 22 exact duplicate records, resulting in **7,021 unique customer accounts**.
- **Data Coercion:** Handled 11 records with whitespace `TotalCharges` (`" "`) for accounts where `tenure == 0`, coercing them to numeric `0.0`.
- **Categorical Transformation:** 
  - Standardized `"No internet service"` and `"No phone service"` to `"No"`.
  - Binary mapping (`0` / `1`) for demographics and optional digital add-ons.
  - Multi-class One-Hot Encoding (`pd.get_dummies(drop_first=True)`) for `InternetService`, `Contract`, and `PaymentMethod`.

### 2.2 Class Imbalance Handling & Leakage Prevention
The raw dataset exhibited severe class imbalance (~73.4% active, 26.6% churned).
1. **Stratified Split:** 80/20 train-test partition (`stratify=y`, `random_state=42`) producing 5,616 training rows and 1,405 holdout test rows.
2. **Strict SMOTE Isolation:** Synthetic Minority Over-sampling Technique (SMOTE) was applied **strictly to the training partition** with zero test set leakage.
3. **Feature Scaling:** `StandardScaler` fitted solely on training data and packaged into the serialized inference pipeline.

### 2.3 Model Evaluation Matrix

| Configuration | Algorithm | Imbalance Technique | Accuracy | Recall (Primary) | Precision | F1-Score | ROC-AUC | Status |
|---|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Config 1** | Logistic Regression | SMOTE | 75.30% | 69.35% | 52.24% | 59.49% | 83.20% | Benchmark |
| **Config 2** | Random Forest | SMOTE + Threshold (0.4) | 77.15% | 67.47% | 55.56% | 59.70% | 83.30% | Benchmark |
| **Config 3** | XGBoost | SMOTE + GridSearch | 75.73% | 70.43% | 54.20% | 61.24% | 82.54% | Benchmark |
| **Config 4** | Gradient Boosting | SMOTE + Stochastic Boosting | 75.66% | 69.09% | 53.80% | 60.50% | 83.44% | Benchmark |
| **Config 5** | **Logistic Regression (Scaled + SMOTE)** | **StandardScaler + SMOTE (Th=0.39)** | **69.47%** | **83.60%** | **45.80%** | **59.18%** | **83.81%** | **CHAMPION** |
| **Config 6** | Logistic Regression | Cost-Sensitive Class Weight | 73.45% | 76.08% | 50.89% | 61.24% | 84.00% | Benchmark |

### 2.4 Why Recall is the Deciding Metric
In subscription services, the business cost matrix is asymmetric:
- **False Negative (Missed Churner):** Subscriber cancels unnoticed. The business loses 12–36 months of recurring revenue (~$1,200–$3,500 CLV).
- **False Positive (False Alarm):** A safe customer receives a retention outreach or a 10% loyalty discount (~$10–$25 cost).

By deploying **Logistic Regression (Scaled + SMOTE)** with an **83.6% Recall**, the platform catches 311 out of 372 churners on the holdout test set, mitigating revenue leakage by over 80%.

---

## 3. Authentication, Security & RBAC

CHURNIQ implements modern security standards:

### 3.1 Security Specifications
- **Password Hashing:** **Argon2id** (`argon2-cffi`) with unique per-user cryptographic salts.
- **Session Tokens:** PyJWT tokens with expiry timestamps and secure bearer authentication.
- **No Automatic Admin Signup:** Public registration strictly provisions the restricted `ANALYST` role; administrator privileges can never be self-assigned.
- **First-Login Password Policy:** Bootstrapped administrator accounts require a mandatory password reset on first login (`must_change_password=True`).
- **Privilege Escalation Protection:** Only `SUPER_ADMIN` accounts can promote or demote other administrative users. Self-demotion and self-suspension are blocked.

### 3.2 Role Permissions Matrix

| Platform Capability | SUPER_ADMIN | ADMIN | ANALYST | VIEWER |
| :--- | :---: | :---: | :---: | :---: |
| View Dashboards & Insights | Yes | Yes | Yes | Yes |
| Run Churn Predictions | Yes | Yes | Yes | No |
| What-If Scenario Simulation | Yes | Yes | Yes | No |
| Delete Prediction Records | Yes | Yes | No | No |
| Adjust ML Decision Threshold | Yes | Yes | Yes | No |
| Access Admin Center (`/admin`) | Yes | Yes | No | No |
| Manage User Roles & Accounts | Yes | Yes | No | No |
| Promote to ADMIN / SUPER_ADMIN | Yes | No | No | No |
| Suspend / Reactivate Accounts | Yes | Yes | No | No |
| System Runtime Diagnostics | Yes | Yes | No | No |

---

## 4. Platform Features & Pages

1. **Executive Dashboard (`Overview`):** Clean KPI metrics (Total Customers, Active Subscribers, Churned Subscribers, Average Monthly Revenue), retention donut chart, and contract churn bar chart.
2. **Predict Churn (`Predict`):** 4-section input form (Account Profile, Services, Contract & Billing, Usage) with live probability gauge, risk classification (`Low`, `Medium`, `High`), and suggested retention playbooks.
3. **Customer Directory (`Customers`):** Real-time directory across 7,021 customer records. Supports multi-column search, churn status filtering, contract filtering, column sorting, pagination, and one-click CSV export.
4. **Model Benchmarks (`Models`):** Cross-architecture performance comparison across all 6 model iterations with accuracy/recall bar charts, confusion matrix visualizers, and mathematical rationale.
5. **Feature Importance (`Explainability`):** Global feature coefficients showing positive churn drivers (Fiber Optic, Month-to-Month contracts, Electronic Checks) vs protective loyalty anchors (2-Year Contracts, Tech Support, Online Security). Includes a live **What-If Scenario Simulator**.
6. **Retention Playbooks (`Insights`):** Five empirical business intelligence reports detailing statistical attrition differentials paired with operational retention playbooks.
7. **Prediction History (`History`):** Persistent audit log in PostgreSQL / SQLite. Supports search, risk filters, CSV export, and record deletion.
8. **Platform Settings (`Settings`):** Personal profile management, password updates, ML decision threshold slider (0.25–0.75), and backend microservice health check.
9. **Architecture Overview (`About`):** Technical documentation covering the 10-stage applied ML pipeline, model parameters, and infrastructure architecture.

---

## 5. Admin Center & Governance

Accessible at `/admin` for users with `SUPER_ADMIN` or `ADMIN` roles:

- **Section A — Overview:** Total registered users, active vs. suspended users, role distribution, 24-hour prediction volume, and system heartbeat.
- **Section B — User Management:** Search users by name/email, filter by role/status, change user roles, and activate or suspend accounts.
- **Section C — Prediction Monitoring:** Search and audit all customer predictions, inspect churn probability distributions, and review timestamps.
- **Section D — System Diagnostics:** Live API microservice health, database dialect, production champion model parameters, and CORS configurations.
- **Section E — Admin Profile:** Manage personal administrator credentials, change passwords, and terminate sessions.

---

## 6. API Endpoints

FastAPI exposes RESTful endpoints with Pydantic v2 schemas:

### Authentication & Profiles
- `POST /api/auth/login` — Authenticate credentials, issue JWT access token.
- `POST /api/auth/register` — Register new restricted `ANALYST` account.
- `POST /api/auth/first-login-change-password` — Mandatory password update for bootstrapped accounts.
- `POST /api/auth/forgot-password` — Request password reset token.
- `POST /api/auth/reset-password` — Reset password using verified token.
- `POST /api/auth/change-password` — Change password for authenticated session.
- `PUT /api/auth/profile` — Update personal profile details.
- `GET /api/auth/demo-accounts` — List pre-configured development evaluation accounts.

### Administration (`require_admin`)
- `GET /api/admin/overview` — Administrative KPI overview and user/prediction counts.
- `GET /api/admin/users` — Paginated user directory with search, role, and status filters.
- `PUT /api/admin/users/{user_id}/role` — Update user role (requires `SUPER_ADMIN` for admin roles).
- `PUT /api/admin/users/{user_id}/status` — Activate or suspend a user account.
- `GET /api/admin/predictions` — Paginated prediction records and risk distribution.
- `GET /api/admin/system` — Microservice, database, and ML runtime diagnostics.

### Predictions & Inference
- `POST /api/predict` — Compute churn probability, assign risk tier, log audit record.
- `GET /api/predictions` — Paginated prediction audit log with risk filtering.
- `GET /api/predictions/{id}` — Retrieve complete prediction detail.
- `DELETE /api/predictions/{id}` — Delete prediction record (Admin/Analyst).
- `GET /api/predictions/export/csv` — Streamed CSV export of logged predictions.

### Customers & Analytics
- `GET /api/dashboard/summary` — Aggregated KPI metrics (Total, Churned, Active, Churn Rate).
- `GET /api/dashboard/churn-distribution` — Multi-dimensional Recharts distribution data.
- `GET /api/customers` — Paginated customer directory with multi-field search and filters.
- `GET /api/customers/{id}` — Profile specification for an individual customer.
- `GET /api/customers/export/csv` — Export filtered customer records as CSV.
- `GET /api/models/performance` — Comparison benchmarks across all 6 model architectures.
- `GET /api/explainability` — Global feature importance coefficients.
- `POST /api/explainability/what-if` — Live probability delta simulator.
- `GET /api/insights` — Empirical business findings and retention playbooks.

---

## 7. Local Development Setup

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

# Run idempotent database bootstrap (creates super admin and demo accounts)
python -m app.bootstrap

# Run test suite (17 tests covering API, Auth, RBAC, Admin, and Argon2)
python -m pytest -v

# Start FastAPI development server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
*API documentation available at:* `http://127.0.0.1:8000/docs`

### Step 3: Frontend Setup
In a new terminal window:
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Build production bundle to verify types
npm run build

# Start Vite development server
npm run dev
```
*Dashboard will be live at:* `http://localhost:5173`

---

## 8. Production Deployment Guide

### Frontend Deployment (Vercel)
1. Sign in to [Vercel](https://vercel.com) and click **"Add New Project"**.
2. Select this repository and configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL`: URL of your deployed backend (e.g., `https://churniq-backend.onrender.com`).
4. Click **Deploy**.

### Backend Deployment (Render)
1. Sign in to [Render](https://render.com).
2. Create a new **PostgreSQL** database:
   - Name: `churniq-db`
   - Database: `churniq`
   - Plan: Free tier
3. Create a new **Web Service**:
   - Connect this repository.
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt && python train_models.py`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `ENVIRONMENT`: `production`
   - `DATABASE_URL`: Connection string from your Render PostgreSQL database.
   - `JWT_SECRET_KEY`: Secure generated secret string.
   - `DATASET_PATH`: `../WA_Fn-UseC_-Telco-Customer-Churn.csv`
   - `ARTIFACTS_DIR`: `./artifacts`
5. Alternatively, deploy via Render's Blueprint with the included `render.yaml`.

---

## 9. Pre-Configured Test Accounts

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **SUPER_ADMIN** | `shylagarg@gmail.com` | `Admin@123` *(change on 1st login)* | Full platform, user role management, system diagnostics |
| **ADMIN** | `admin@churniq.com` | `Admin@123` | User management & platform administration |
| **ANALYST** | `analyst@churniq.com` | `Analyst@123` | Customer explorer, predictions, What-If simulator |
| **VIEWER** | `viewer@churniq.com` | `Viewer@123` | Read-only dashboards and insights |

---

## 10. License & Author

- **Author:** Shyla Garg
- **Repository:** [https://github.com/shylagarg01/telecom-churn-prediction](https://github.com/shylagarg01/telecom-churn-prediction)
- **License:** MIT License — Open for academic, professional, and commercial reference.
