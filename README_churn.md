# Telecom Customer Churn Prediction

An end-to-end machine learning project to predict customer churn for a telecom company using the IBM Telco Customer dataset. Multiple classification models were trained and compared, with a focus on maximising **recall** to correctly identify at-risk customers.

---

## Results

| Model | Accuracy | Precision | Recall | F1 Score |
|---|---|---|---|---|
| Logistic Regression (SMOTE) | 75.30% | 52.55% | 69.35% | 59.79% |
| Random Forest (SMOTE) | 77.15% | 55.65% | 67.47% | 60.99% |
| XGBoost (SMOTE) | 75.73% | 53.14% | 70.43% | 60.58% |
| Gradient Boosting (SMOTE) | 75.66% | 53.10% | 69.09% | 60.05% |
| **Logistic Regression (Scaled + SMOTE)** | 69.47% | 45.80% | **83.60%** | 59.18% |
| Logistic Regression (Class Weight) | 73.45% | 49.91% | 76.08% | 60.28% |

**Best Model: Logistic Regression (Scaled + SMOTE)** — chosen for its highest recall of **83.6%**, making it the most effective at identifying churning customers, which is the critical business goal.

---

## What This Project Does

- Loads and explores the **IBM Telco Customer Churn dataset** (7,043 customers, 20 features)
- Performs **data cleaning** — resolves TotalCharges type mismatch caused by blank values for zero-tenure customers, removes 22 duplicate records
- Conducts **EDA** using Pandas, Matplotlib, and Seaborn to identify key churn drivers (high monthly charges, low tenure, month-to-month contracts)
- Handles **class imbalance** (Non-churn: 5,174 vs Churn: 1,869) using **SMOTE** (Synthetic Minority Oversampling Technique)
- Trains and compares **6 model configurations** across 4 algorithms
- Evaluates using **Precision, Recall, F1-Score, Accuracy**, and **Confusion Matrix**
- Justifies final model selection based on business-critical metric (recall > precision for churn use case)

---

## Why Recall Over Accuracy?

In a churn prediction problem, the cost of **missing a churning customer** (false negative) is much higher than flagging a non-churning customer (false positive). Missing a churner means losing them permanently. Flagging a non-churner just means sending them an unnecessary retention offer.

Therefore, **recall was chosen as the primary evaluation metric** over accuracy.

---

## Tech Stack

- Python
- Pandas & NumPy
- Scikit-learn
- XGBoost
- imbalanced-learn (SMOTE)
- Matplotlib & Seaborn

---

## Project Structure

```
telecom-churn-prediction/
│
├── TelecomChurn_Final_.ipynb    # Main notebook (EDA + modelling + evaluation)
├── README.md                    # This file
└── requirements.txt             # Dependencies
```

---

## How to Run

**1. Clone the repository**
```bash
git clone https://github.com/shylagarg01/telecom-churn-prediction.git
cd telecom-churn-prediction
```

**2. Install dependencies**
```bash
pip install -r requirements.txt
```

**3. Open the notebook**
```bash
jupyter notebook TelecomChurn_Final_.ipynb
```

> The IBM Telco dataset is included in the notebook. No separate download needed.

---

## Key Findings from EDA

- Customers with **month-to-month contracts** churn significantly more than those on 1 or 2-year contracts
- **High monthly charges** strongly correlate with churn
- Customers with **low tenure** (new customers) are at higher risk
- Customers without **tech support or online security** services show higher churn rates

---

## Authors

**Shivam Jindal · Shivam Grover · Shyla Garg**  
B.E. CSE (Artificial Intelligence & Machine Learning) — Chitkara University  
Course: Supervised & Unsupervised Learning (24CAI0203) · Jan–Jun 2026

[LinkedIn](https://linkedin.com/in/shylagarg) · [GitHub](https://github.com/shylagarg01)
