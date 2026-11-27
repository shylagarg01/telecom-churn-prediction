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
        <div className="h-28 bg-[#111827] rounded-2xl border border-[#1E293B]" />
        <div className="h-80 bg-[#111827] rounded-2xl border border-[#1E293B]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-[#111827] border border-[#1E293B] rounded-2xl shadow-xl">
        <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-2">Error Loading Models Benchmark Lab</h3>
        <p className="text-xs text-[#94A3B8] mb-4">{error}</p>
        <button
          onClick={fetchPerformance}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
        >
          <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" /> Retry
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Model Benchmarks</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Evaluation metrics across 6 trained model architectures tested on the 1,405 holdout test records.
          </p>
        </div>
      </div>

      {/* Why Recall is King Banner */}
      <div className="p-5 rounded-2xl bg-[#111827] border border-indigo-500/30 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0 mt-0.5">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">
              Why Recall is the Primary Decision Metric in Telecom Churn
            </h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              In telecommunications subscriber management, the business asymmetry is severe:
              <span className="text-rose-400 font-semibold"> False Negatives</span> (failing to identify an actual churner)
              results in immediate and permanent loss of Customer Lifetime Value ($1,200+ annual ARR). Conversely,
              <span className="text-emerald-400 font-semibold"> False Positives</span> (reaching out to a safe subscriber with a retention incentive)
              only costs a nominal discount or engagement message ($10–$25). Therefore, maximizing
              <span className="text-cyan-400 font-bold"> Recall (83.6%)</span> captures more than 4 out of every 5 churners before they cancel.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Comparison Chart */}
      <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              Recall & Accuracy Benchmark Comparison Across Architectures
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Cross-comparison across all 6 models on test holdout set
            </p>
          </div>
          <span className="text-xs font-mono font-medium text-cyan-400 bg-[#0D131F] px-2.5 py-1 rounded-lg border border-[#1E293B]">
            Holdout Test Split: 1,405 rows
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" domain={[40, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D131F',
                  borderColor: '#1E293B',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
                formatter={(val: any) => [`${val}%`, 'Score']}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="circle"
              />
              <Bar dataKey="Recall" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Recall (Primary)" />
              <Bar dataKey="Accuracy" fill="#06B6D4" radius={[6, 6, 0, 0]} name="Accuracy" />
              <Bar dataKey="F1" fill="#10B981" radius={[6, 6, 0, 0]} name="F1-Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Benchmark Table */}
      <div className="bg-[#111827] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-[#1E293B] bg-[#0D131F] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">Comprehensive Evaluation Performance Matrix</h3>
          <span className="text-xs text-[#94A3B8]">Click any model row to inspect its live Confusion Matrix</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1E293B] bg-[#0D131F] text-[#94A3B8] font-semibold">
                <th className="py-3 px-4">Algorithm & Configuration</th>
                <th className="py-3 px-3">Sampling Technique</th>
                <th className="py-3 px-3">Accuracy</th>
                <th className="py-3 px-3">Recall (Primary)</th>
                <th className="py-3 px-3">Precision</th>
                <th className="py-3 px-3">F1-Score</th>
                <th className="py-3 px-3">ROC-AUC</th>
                <th className="py-3 px-4 text-center">Inference Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]/70">
              {data.models.map((m) => {
                const isCurrent = activeModelId === m.id;
                return (
                  <tr
                    key={m.id}
                    onClick={() => setActiveModelId(m.id)}
                    className={`cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-indigo-500/15 border-l-4 border-indigo-500'
                        : 'hover:bg-[#162032]'
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-white flex items-center gap-2">
                      {m.is_selected && <Award className="w-3.5 h-3.5 text-cyan-400" />}
                      <span>{m.name}</span>
                    </td>
                    <td className="py-3 px-3 text-[#94A3B8]">{m.technique}</td>
                    <td className="py-3 px-3 font-mono text-white">{m.accuracy}%</td>
                    <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                      {m.recall}%
                    </td>
                    <td className="py-3 px-3 font-mono text-[#94A3B8]">{m.precision}%</td>
                    <td className="py-3 px-3 font-mono text-[#94A3B8]">{m.f1_score}%</td>
                    <td className="py-3 px-3 font-mono text-white">{m.roc_auc}%</td>
                    <td className="py-3 px-4 text-center">
                      {m.is_selected ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          LIVE PRODUCTION
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#64748B] font-medium">Evaluation Benchmark</span>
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
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Confusion Matrix Visualizer</h3>
              <p className="text-xs text-[#94A3B8]">
                Active Architecture: <span className="text-cyan-400 font-semibold">{selectedModel.name}</span>
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-lg bg-[#0D131F] border border-[#1E293B] text-[#94A3B8]">
              N = 1,405 Test Rows
            </span>
          </div>

          {selectedModel.confusion_matrix && (
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto my-4 text-center">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] font-mono uppercase text-emerald-400 block font-semibold">True Negative (TN)</span>
                <span className="text-2xl font-bold font-mono text-emerald-300 mt-1 block">
                  {selectedModel.confusion_matrix[0][0]}
                </span>
                <span className="text-[10px] text-[#94A3B8]">Correctly identified Safe</span>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] font-mono uppercase text-amber-400 block font-semibold">False Positive (FP)</span>
                <span className="text-2xl font-bold font-mono text-amber-300 mt-1 block">
                  {selectedModel.confusion_matrix[0][1]}
                </span>
                <span className="text-[10px] text-[#94A3B8]">False alarm safe customer</span>
              </div>

              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <span className="text-[10px] font-mono uppercase text-rose-400 block font-semibold">False Negative (FN)</span>
                <span className="text-2xl font-bold font-mono text-rose-300 mt-1 block">
                  {selectedModel.confusion_matrix[1][0]}
                </span>
                <span className="text-[10px] text-rose-400 font-semibold">Missed churner (Costly)</span>
              </div>

              <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <span className="text-[10px] font-mono uppercase text-indigo-400 block font-semibold">True Positive (TP)</span>
                <span className="text-2xl font-bold font-mono text-indigo-300 mt-1 block">
                  {selectedModel.confusion_matrix[1][1]}
                </span>
                <span className="text-[10px] text-[#94A3B8]">Successfully caught churner</span>
              </div>
            </div>
          )}

          <div className="text-[11px] text-[#94A3B8] text-center pt-3 border-t border-[#1E293B]">
            Sensitivity (Recall): <strong className="text-white">{selectedModel.recall}%</strong> • Specificity: <strong className="text-white">{Math.round((selectedModel.confusion_matrix[0][0] / (selectedModel.confusion_matrix[0][0] + selectedModel.confusion_matrix[0][1])) * 100)}%</strong>
          </div>
        </div>

        {/* Selected Model Technical Specifications */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-2xl space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#1E293B]">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Production Champion Selection Rationale</h3>
          </div>

          <div className="space-y-3 text-xs text-[#94A3B8]">
            <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="font-semibold text-white block mb-0.5">Algorithm Architecture</span>
              <span>Logistic Regression with L2 Regularization & Standard Scaled Features (23 input dimensions)</span>
            </div>

            <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="font-semibold text-white block mb-0.5">Imbalance Mitigation</span>
              <span>Synthetic Minority Over-sampling Technique (SMOTE) applied strictly to Training Folds to prevent data leakage</span>
            </div>

            <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="font-semibold text-white block mb-0.5">Decision Threshold Tuning</span>
              <span>Calibrated at 0.39 threshold to maximize sensitivity/recall and prevent customer revenue leakage</span>
            </div>

            <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="font-semibold text-white block mb-0.5">Production Deployment Advantages</span>
              <span>Sub-millisecond inference latency, zero memory drift, transparent coefficient explainability</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
