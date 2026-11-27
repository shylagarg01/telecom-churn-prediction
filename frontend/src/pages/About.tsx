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
    { title: 'Data Ingestion', desc: 'IBM Telco Customer Churn dataset with 7,043 subscriber records.' },
    { title: 'Data Cleaning', desc: 'Deduplicated 22 identical records, coerced whitespace TotalCharges to numerical zeroes.' },
    { title: 'EDA & Feature Analysis', desc: 'Identified month-to-month contracts, fiber optic pricing, and manual check payments as top attrition factors.' },
    { title: 'Preprocessing Pipeline', desc: 'Binary conversion, One-Hot Encoding for categorical features, StandardScaler for numerical variables.' },
    { title: 'Stratified Partitioning', desc: '80/20 train-test partition stratified on churn class to preserve real-world incidence.' },
    { title: 'SMOTE Oversampling', desc: 'Applied strictly to training folds to overcome class imbalance without test set leakage.' },
    { title: 'Model Exploration', desc: 'Trained and evaluated Logistic Regression, Random Forest, XGBoost, and Gradient Boosting.' },
    { title: 'Multi-Metric Evaluation', desc: 'Evaluated Accuracy, Precision, Recall, F1, ROC-AUC, and full Confusion Matrices.' },
    { title: 'Champion Selection', desc: 'Selected Logistic Regression (Scaled + SMOTE) for industry-leading 83.6% Recall.' },
    { title: 'Full-Stack Serving', desc: 'FastAPI microservices, Argon2id auth with RBAC, PostgreSQL/SQLite persistence, and React TypeScript SaaS interface.' },
  ];

  const algorithms = [
    {
      name: 'Logistic Regression (Scaled + SMOTE)',
      role: 'Selected Production Champion',
      tag: '83.6% Recall Champion',
      desc: 'Linear probability model with L2 regularization. Highly interpretable through standardized coefficients, sub-millisecond inference latency, and excellent recall when scaled and paired with SMOTE.',
    },
    {
      name: 'Random Forest Classifier',
      role: 'Ensemble Bagging Benchmark',
      tag: '77.1% Recall',
      desc: 'Ensemble of 300 decorrelated decision trees. Provided non-linear feature interaction benchmarks and Gini-based importance metrics.',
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
      <div className="p-6 rounded-xl bg-[#111827] border border-[#1E293B]">
        <h1 className="text-xl font-bold text-white tracking-tight">
          CHURNIQ Architecture & Model Specifications
        </h1>
        <p className="text-xs text-[#94A3B8] max-w-2xl leading-relaxed mt-1">
          Full-stack customer intelligence platform built on the IBM Telco dataset (7,021 cleaned records) using a calibrated Logistic Regression champion model with SMOTE and StandardScaler.
        </p>

        <div className="pt-4 flex flex-wrap items-center gap-3">
          <a
            href="https://github.com/shylagarg01/telecom-churn-prediction"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Code2 className="w-4 h-4" /> View GitHub Repository <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-xs text-slate-400 font-mono">
            Model: Logistic Regression (83.6% Recall, 0.39 Threshold)
          </span>
        </div>
      </div>

      {/* Machine Learning Pipeline Flow */}
      <div className="p-6 rounded-xl bg-[#111827] border border-[#1E293B] shadow-lg space-y-4">
        <div className="flex items-center gap-2.5">
          <Workflow className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Ten-Stage Machine Learning Engineering Workflow</h3>
        </div>
        <p className="text-xs text-[#94A3B8]">
          Rigorous lifecycle from raw telemetry data collection to real-time API inference and persistent audit logging:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {workflowSteps.map((step, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-lg bg-[#0D131F] border border-[#1E293B] flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-xs font-bold font-mono shrink-0">
                {idx + 1}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-white">{step.title}</h4>
                <p className="text-[11px] text-[#94A3B8] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Model Benchmark Overview */}
      <div className="p-6 rounded-xl bg-[#111827] border border-[#1E293B] shadow-lg space-y-4">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Evaluated Machine Learning Algorithms</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {algorithms.map((algo, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border space-y-2 ${
                algo.role.includes('Selected')
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-[#0D131F] border-[#1E293B]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{algo.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    algo.role.includes('Selected')
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {algo.tag}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-slate-400">{algo.role}</div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{algo.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Stack Architecture Specifications */}
      <div className="p-6 rounded-xl bg-[#111827] border border-[#1E293B] shadow-lg space-y-4">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Production Architecture & Technology Stack</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-[#0D131F] border border-[#1E293B] space-y-1.5">
            <span className="font-bold text-white block">Frontend Client</span>
            <p className="text-[#94A3B8] leading-relaxed">
              React 19, TypeScript 5.7, Vite 6, Tailwind CSS 3.4, Recharts 2.15, Dark-Mode-First Theme Engine, and Lucide Icons.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#0D131F] border border-[#1E293B] space-y-1.5">
            <span className="font-bold text-white block">Backend Microservice</span>
            <p className="text-[#94A3B8] leading-relaxed">
              FastAPI 0.115, Python 3.12, Pydantic v2 schemas, Argon2id password hashing, PyJWT authentication, and RBAC authorization guardrails.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#0D131F] border border-[#1E293B] space-y-1.5">
            <span className="font-bold text-white block">Database & Hosting</span>
            <p className="text-[#94A3B8] leading-relaxed">
              PostgreSQL in production with SQLite development fallback, Docker containerization, Render deployment blueprint, and Vercel edge frontend.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
