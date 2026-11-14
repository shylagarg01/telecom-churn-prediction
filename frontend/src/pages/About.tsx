import React from 'react';
import {
  Info,
  GitBranch,
  Database,
  Cpu,
  Layers,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Code2,
  Workflow,
  Sparkles,
} from 'lucide-react';

export const About: React.FC = () => {
  const workflowSteps = [
    { title: 'Data Collection', desc: 'IBM Telco Customer Churn dataset with 7,043 subscriber accounts.' },
    { title: 'Data Cleaning', desc: 'Deduplicated 22 identical records, coerced whitespace TotalCharges to zero.' },
    { title: 'EDA & Analysis', desc: 'Identified contract duration, fiber optic pricing, and payment methods as primary factors.' },
    { title: 'Feature Preprocessing', desc: 'Binary mapping, one-hot encoding for categorical variables, StandardScaler for numericals.' },
    { title: 'Stratified Split', desc: '80/20 train-test partition (stratified by churn target) to eliminate distribution drift.' },
    { title: 'SMOTE Oversampling', desc: 'Applied strictly to training partition to balance classes without test leakage.' },
    { title: 'Model Training', desc: 'Trained Logistic Regression, Random Forest, XGBoost, and Gradient Boosting models.' },
    { title: 'Model Evaluation', desc: 'Evaluated Accuracy, Precision, Recall, F1, ROC-AUC and Confusion Matrices.' },
    { title: 'Champion Selection', desc: 'Selected Logistic Regression (Scaled + SMOTE) for industry-leading 83.6% Recall.' },
    { title: 'Full-Stack Deployment', desc: 'FastAPI microservice backend, PostgreSQL database, React TypeScript dashboard.' },
  ];

  const algorithms = [
    {
      name: 'Logistic Regression',
      role: 'Selected Production Model',
      tag: '83.6% Recall Champion',
      desc: 'Linear probability model with L2 regularization. Highly interpretable through coefficients, sub-millisecond inference latency, and excellent recall when scaled and paired with SMOTE.',
    },
    {
      name: 'Random Forest Classifier',
      role: 'Ensemble Bagging Benchmark',
      tag: '77.1% Recall',
      desc: 'Ensemble of 300 decorrelated decision trees. Provided non-linear feature interactions and Gini-based importance metrics for cross-verification.',
    },
    {
      name: 'XGBoost (Extreme Gradient Boosting)',
      role: 'Tree Boosting Benchmark',
      tag: '70.4% Recall',
      desc: 'Optimized distributed gradient boosted trees with column subsampling and learning rate shrinkage. High precision on complex customer segments.',
    },
    {
      name: 'Gradient Boosting Classifier',
      role: 'Sequential Boosting Benchmark',
      tag: '69.1% Recall',
      desc: 'Sequential decision tree boosting minimizing logistic loss function. Validated boundary stability across service combinations.',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      {/* Hero Section */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-card via-[#131C2D] to-background border border-border shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary-light text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> End-to-End Applied Machine Learning Architecture
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            CHURNIQ — Customer Intelligence Platform
          </h1>
          <p className="text-sm text-foreground-muted max-w-2xl leading-relaxed">
            A production-ready SaaS customer intelligence and churn prediction platform designed to transform
            telecom subscription data into actionable retention decisions, mitigating revenue leakage and maximizing customer lifetime value.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="https://github.com/shylagarg01/telecom-churn-prediction"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 shadow-md shadow-primary/20"
            >
              <Code2 className="w-4 h-4" /> View GitHub Repository <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-xs text-foreground-subtle font-mono">
              Dataset: IBM Telco Customer Churn (7,021 Verified Records)
            </span>
          </div>
        </div>
      </div>

      {/* Machine Learning Pipeline Flow */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex items-center gap-2.5">
          <Workflow className="w-5 h-5 text-accent-cyan" />
          <h3 className="text-base font-bold text-white">Full Machine Learning Engineering Workflow</h3>
        </div>
        <p className="text-xs text-foreground-muted">
          Ten-stage rigorous lifecycle from raw telemetry data collection to real-time API serving:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {workflowSteps.map((step, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-background/50 border border-border/60 flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary-light border border-primary/30 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                {idx + 1}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{step.title}</h4>
                <p className="text-[11px] text-foreground-muted mt-0.5">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Algorithms Detailed Breakdown */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-primary-light" />
          <h3 className="text-base font-bold text-white">Evaluated ML Algorithms & Ensembles</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {algorithms.map((algo, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-background/60 border border-border/80 space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white">{algo.name}</h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-primary/10 text-primary-light border border-primary/20">
                  {algo.tag}
                </span>
              </div>
              <span className="text-[11px] text-foreground-subtle block font-medium">
                {algo.role}
              </span>
              <p className="text-[11px] text-foreground-muted leading-relaxed">{algo.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SMOTE & Data Leakage Prevention */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-status-success" />
          <h3 className="text-base font-bold text-white">
            Class Imbalance Handling & Strict Data Leakage Prevention
          </h3>
        </div>
        <p className="text-xs text-foreground-muted leading-relaxed">
          The IBM Telco dataset exhibits natural class imbalance (~73.4% retained, 26.6% churned).
          Standard training without rebalancing causes models to bias towards the majority class,
          resulting in dangerously low recall (missing 50%+ of actual churners).
        </p>
        <p className="text-xs text-foreground-muted leading-relaxed">
          To overcome this, <span className="text-white font-semibold">Synthetic Minority Over-sampling Technique (SMOTE)</span> was applied.
          Crucially, to prevent data leakage, SMOTE was fitted <span className="text-status-warning font-semibold">strictly on the training split</span> after
          performing a stratified 80/20 train-test partition. Validation and testing sets remained completely untouched with true empirical distributions.
        </p>
      </div>

      {/* Technology Stack Grid */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-accent-cyan" />
          Enterprise Technology Stack
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">Frontend</span>
            <span className="font-semibold text-white mt-1 block">React 19 + TypeScript</span>
            <span className="text-[10px] text-foreground-subtle">Vite, Tailwind, Recharts</span>
          </div>

          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">Backend API</span>
            <span className="font-semibold text-white mt-1 block">FastAPI + Python 3.12</span>
            <span className="text-[10px] text-foreground-subtle">Pydantic, Uvicorn, ASGI</span>
          </div>

          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">Machine Learning</span>
            <span className="font-semibold text-white mt-1 block">Scikit-learn & XGBoost</span>
            <span className="text-[10px] text-foreground-subtle">imbalanced-learn, Joblib</span>
          </div>

          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">Persistence</span>
            <span className="font-semibold text-white mt-1 block">PostgreSQL ORM</span>
            <span className="text-[10px] text-foreground-subtle">SQLAlchemy, SQLite dev</span>
          </div>
        </div>
      </div>
    </div>
  );
};
