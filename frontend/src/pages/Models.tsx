import React, { useState, useEffect } from 'react';
import {
  Gauge,
  ShieldCheck,
  Award,
  AlertCircle,
  HelpCircle,
  BarChart2,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { api } from '../services/api';
import { ModelPerformanceResponse } from '../types';

export const Models: React.FC = () => {
  const [data, setData] = useState<ModelPerformanceResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeModelId, setActiveModelId] = useState<string>('lr_scaled_smote');

  const fetchPerformance = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getModelPerformance();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch model performance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-card rounded-2xl border border-border" />
        <div className="h-80 bg-card rounded-2xl border border-border" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-card border border-border rounded-xl">
        <AlertCircle className="w-10 h-10 text-status-warning mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">Error Loading Models Lab</h3>
        <p className="text-sm text-foreground-muted mb-4">{error}</p>
        <button
          onClick={fetchPerformance}
          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg"
        >
          <RefreshCw className="w-3.5 h-3.5 inline mr-1" /> Retry
        </button>
      </div>
    );
  }

  // Comparison data for bar chart
  const chartData = data.models.map((m) => ({
    name: m.name.replace(' + SMOTE', '').replace('Logistic Regression', 'LogReg'),
    Recall: m.recall,
    Accuracy: m.accuracy,
    Precision: m.precision,
    F1: m.f1_score,
    is_selected: m.is_selected,
  }));

  const selectedModel = data.models.find((m) => m.id === activeModelId) || data.models[0];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Gauge className="w-6 h-6 text-primary-light" />
            Model Performance Lab
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Rigorous cross-comparison across all 6 model configurations tested on IBM Telco Churn
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1 rounded-full bg-status-success/15 text-status-success border border-status-success/30 font-semibold flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" /> Champion: Logistic Regression (Scaled + SMOTE) • 83.6% Recall
          </span>
        </div>
      </div>

      {/* Why Recall is King Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-card via-[#152136] to-card border border-primary/30 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-primary/20 text-primary-light border border-primary/30 shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-white">
              Why Recall is the Primary Decision Metric in Telecom Churn
            </h3>
            <p className="text-xs text-foreground-muted leading-relaxed">
              In telecommunications subscriber management, the business asymmetry is severe:
              <span className="text-status-danger font-semibold"> False Negatives</span> (failing to identify an actual churner)
              results in immediate and permanent loss of Customer Lifetime Value ($1,200+ annual ARR). Conversely,
              <span className="text-status-success font-semibold"> False Positives</span> (reaching out to a safe subscriber with a retention incentive)
              only costs a nominal discount or engagement message ($10-$25). Therefore, maximizing
              <span className="text-white font-semibold"> Recall (83.6%)</span> captures over 4 out of every 5 churners before they cancel.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Comparison Chart */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-accent-cyan" />
              Recall & Accuracy Benchmark Comparison
            </h3>
            <p className="text-xs text-foreground-muted">
              Comparison across all 6 model architectures on test holdout set (1,405 customers)
            </p>
          </div>
          <span className="text-[11px] font-mono text-primary-light">Test Set Size: 1,405 rows</span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" domain={[40, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0E1421',
                  borderColor: '#1E293B',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val}%`, 'Score']}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="circle"
              />
              <Bar dataKey="Recall" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Accuracy" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="F1" fill="#14B8A6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Benchmark Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-border bg-background/40 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Full Evaluation Performance Matrix</h3>
          <span className="text-xs text-foreground-subtle">Click a model to inspect its Confusion Matrix</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-background/60 text-foreground-subtle font-semibold">
                <th className="py-3 px-4">Algorithm & Configuration</th>
                <th className="py-3 px-3">Sampling Technique</th>
                <th className="py-3 px-3">Accuracy</th>
                <th className="py-3 px-3">Recall (Primary)</th>
                <th className="py-3 px-3">Precision</th>
                <th className="py-3 px-3">F1-Score</th>
                <th className="py-3 px-3">ROC-AUC</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {data.models.map((m) => {
                const isCurrent = activeModelId === m.id;
                return (
                  <tr
                    key={m.id}
                    onClick={() => setActiveModelId(m.id)}
                    className={`cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-primary/10 border-l-4 border-primary'
                        : 'hover:bg-card-hover/60'
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-white flex items-center gap-2">
                      {m.is_selected && <Award className="w-3.5 h-3.5 text-primary-light" />}
                      <span>{m.name}</span>
                    </td>
                    <td className="py-3 px-3 text-foreground-muted">{m.technique}</td>
                    <td className="py-3 px-3 font-mono text-white">{m.accuracy}%</td>
                    <td className="py-3 px-3 font-mono font-bold text-status-success">
                      {m.recall}%
                    </td>
                    <td className="py-3 px-3 font-mono text-foreground-muted">{m.precision}%</td>
                    <td className="py-3 px-3 font-mono text-foreground-muted">{m.f1_score}%</td>
                    <td className="py-3 px-3 font-mono text-accent-cyan">{m.roc_auc}%</td>
                    <td className="py-3 px-4 text-center">
                      {m.is_selected ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary-light border border-primary/30">
                          SELECTED
                        </span>
                      ) : (
                        <span className="text-[10px] text-foreground-subtle">Benchmark</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Model Deep Dive & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confusion Matrix Visualizer */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-card border border-border shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Confusion Matrix Visualizer</h3>
              <p className="text-xs text-foreground-muted">
                Displaying results for: <span className="text-primary-light font-semibold">{selectedModel.name}</span>
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-card-hover border border-border">
              N = 1,405 Test Rows
            </span>
          </div>

          {selectedModel.confusion_matrix && (
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto my-4 text-center">
              <div className="p-4 rounded-xl bg-status-success/10 border border-status-success/30">
                <span className="text-[10px] font-mono uppercase text-foreground-muted block">True Negative (TN)</span>
                <span className="text-2xl font-bold font-mono text-status-success mt-1 block">
                  {selectedModel.confusion_matrix[0][0]}
                </span>
                <span className="text-[10px] text-foreground-subtle">Correctly identified Safe</span>
              </div>

              <div className="p-4 rounded-xl bg-status-warning/10 border border-status-warning/30">
                <span className="text-[10px] font-mono uppercase text-foreground-muted block">False Positive (FP)</span>
                <span className="text-2xl font-bold font-mono text-status-warning mt-1 block">
                  {selectedModel.confusion_matrix[0][1]}
                </span>
                <span className="text-[10px] text-foreground-subtle">False alarm safe customer</span>
              </div>

              <div className="p-4 rounded-xl bg-status-danger/10 border border-status-danger/30">
                <span className="text-[10px] font-mono uppercase text-foreground-muted block">False Negative (FN)</span>
                <span className="text-2xl font-bold font-mono text-status-danger mt-1 block">
                  {selectedModel.confusion_matrix[1][0]}
                </span>
                <span className="text-[10px] text-foreground-subtle">Missed churner (Costly)</span>
              </div>

              <div className="p-4 rounded-xl bg-primary/10 border border-primary/30">
                <span className="text-[10px] font-mono uppercase text-foreground-muted block">True Positive (TP)</span>
                <span className="text-2xl font-bold font-mono text-primary-light mt-1 block">
                  {selectedModel.confusion_matrix[1][1]}
                </span>
                <span className="text-[10px] text-foreground-subtle">Successfully caught churner</span>
              </div>
            </div>
          )}

          <div className="text-[11px] text-foreground-subtle text-center pt-2 border-t border-border/60">
            Sensitivity (Recall): {selectedModel.recall}% • Specificity: {Math.round((selectedModel.confusion_matrix[0][0] / (selectedModel.confusion_matrix[0][0] + selectedModel.confusion_matrix[0][1])) * 100)}%
          </div>
        </div>

        {/* Selected Model Technical Specifications */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-card border border-border shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-status-success" />
            <h3 className="text-sm font-bold text-white">Production Model Rationale</h3>
          </div>

          <div className="space-y-3 text-xs text-foreground-muted">
            <div className="p-3 rounded-lg bg-background/50 border border-border/60">
              <span className="font-semibold text-white block mb-0.5">Algorithm Architecture</span>
              <span>Logistic Regression with L2 Regularization & Standard Scaled Features</span>
            </div>

            <div className="p-3 rounded-lg bg-background/50 border border-border/60">
              <span className="font-semibold text-white block mb-0.5">Imbalance Mitigation</span>
              <span>Synthetic Minority Over-sampling Technique (SMOTE) applied strictly to Training Folds</span>
            </div>

            <div className="p-3 rounded-lg bg-background/50 border border-border/60">
              <span className="font-semibold text-white block mb-0.5">Decision Threshold Tuning</span>
              <span>Calibrated at 0.39 threshold to maximize recall and prevent churn leakage</span>
            </div>

            <div className="p-3 rounded-lg bg-background/50 border border-border/60">
              <span className="font-semibold text-white block mb-0.5">Deployment Advantages</span>
              <span>Sub-millisecond inference latency, zero memory drift, transparent coefficient explainability</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
