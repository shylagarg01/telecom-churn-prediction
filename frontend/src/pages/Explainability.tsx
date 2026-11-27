import React, { useState, useEffect } from 'react';
import {
  Compass,
  Sliders,
  TrendingDown,
  TrendingUp,
  Shield,
  HelpCircle,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { api } from '../services/api';
import { ExplainabilityResponse, WhatIfResponse } from '../types';

export const Explainability: React.FC = () => {
  const [data, setData] = useState<ExplainabilityResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // What-If Simulator State
  const [whatIfTenure, setWhatIfTenure] = useState<number>(3);
  const [whatIfContract, setWhatIfContract] = useState<string>('Month-to-month');
  const [whatIfTechSupport, setWhatIfTechSupport] = useState<string>('No');
  const [whatIfSecurity, setWhatIfSecurity] = useState<string>('No');
  const [whatIfPayment, setWhatIfPayment] = useState<string>('Electronic check');
  const [whatIfMonthly, setWhatIfMonthly] = useState<number>(85.0);

  const [simResult, setSimResult] = useState<WhatIfResponse | null>(null);
  const [simLoading, setSimLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchExplain = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getExplainability();
        setData(res);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch explainability metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchExplain();
  }, []);

  // Run simulation whenever controls change
  const runSimulation = async () => {
    setSimLoading(true);
    try {
      const baseCustomer = {
        gender: 'Female',
        SeniorCitizen: 0,
        Partner: 'No',
        Dependents: 'No',
        tenure: 2,
        PhoneService: 'Yes',
        MultipleLines: 'No',
        InternetService: 'Fiber optic',
        OnlineSecurity: 'No',
        OnlineBackup: 'No',
        DeviceProtection: 'No',
        TechSupport: 'No',
        StreamingTV: 'Yes',
        StreamingMovies: 'Yes',
        Contract: 'Month-to-month',
        PaperlessBilling: 'Yes',
        PaymentMethod: 'Electronic check',
        MonthlyCharges: 85.0,
        TotalCharges: 170.0,
      };

      const modifications = {
        tenure: whatIfTenure,
        Contract: whatIfContract,
        TechSupport: whatIfTechSupport,
        OnlineSecurity: whatIfSecurity,
        PaymentMethod: whatIfPayment,
        MonthlyCharges: whatIfMonthly,
      };

      const res = await api.simulateWhatIf(baseCustomer, modifications);
      setSimResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setSimLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [whatIfTenure, whatIfContract, whatIfTechSupport, whatIfSecurity, whatIfPayment, whatIfMonthly]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-[#111827] rounded-2xl border border-[#1E293B]" />
        <div className="h-96 bg-[#111827] rounded-2xl border border-[#1E293B]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-[#111827] border border-[#1E293B] rounded-2xl shadow-xl">
        <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-2">Failed to Load Explainability</h3>
        <p className="text-xs text-[#94A3B8] mb-4">{error}</p>
      </div>
    );
  }

  const top12Features = data.global_feature_importance.slice(0, 12).map((f) => ({
    name: f.display_name,
    coefficient: f.coefficient,
    impact: f.impact,
  }));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Feature Importance</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Key factors driving customer churn hazard versus protective loyalty anchors.
          </p>
        </div>
      </div>

      {/* Methodology Guide Callout */}
      <div className="p-5 rounded-2xl bg-[#111827] border border-indigo-500/30 flex items-start gap-3.5 shadow-xl">
        <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-white">Interpreting Model Weights (Log-Odds Impact)</div>
          <p className="text-[#94A3B8] leading-relaxed">
            Coefficients reflect the standardized log-odds direction in our production Logistic Regression model.
            <span className="text-rose-400 font-semibold"> Positive weights (rose)</span> increase customer churn likelihood.
            <span className="text-emerald-400 font-semibold"> Negative weights (emerald)</span> represent protective factors that anchor customer loyalty and reduce attrition hazard.
          </p>
        </div>
      </div>

      {/* Global Feature Impact Chart */}
      <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Global Feature Importance (Model Coefficients)</h3>
            <p className="text-xs text-[#94A3B8]">Top 12 feature weights ranked by absolute statistical magnitude</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-rose-400">
              <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Churn Driver (Hazard)
            </span>
            <span className="flex items-center gap-1.5 font-medium text-emerald-400">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Protective Anchor
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top12Features}
              layout="vertical"
              margin={{ top: 10, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
              <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                width={130}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D131F',
                  borderColor: '#1E293B',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
                formatter={(val: any) => [val, 'Coefficient Weight']}
              />
              <Bar dataKey="coefficient" radius={[0, 6, 6, 0]}>
                {top12Features.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.coefficient > 0 ? '#F43F5E' : '#10B981'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive What-If Scenario Simulator */}
      <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1E293B]">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              Interactive "What-If" Retention Simulator
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Simulate in real-time how altering customer contract terms, adding Tech Support, or switching payment methods reduces churn hazard.
            </p>
          </div>

          <button
            onClick={() => {
              setWhatIfContract('Month-to-month');
              setWhatIfTenure(2);
              setWhatIfTechSupport('No');
              setWhatIfSecurity('No');
              setWhatIfPayment('Electronic check');
              setWhatIfMonthly(85.0);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#0D131F] hover:bg-[#162032] border border-[#1E293B] text-[#94A3B8] hover:text-white text-xs font-medium transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Simulator
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Controls */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Contract Agreement</label>
              <select
                value={whatIfContract}
                onChange={(e) => setWhatIfContract(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Month-to-month">Month-to-month (High Risk)</option>
                <option value="One year">One year commitment</option>
                <option value="Two year">Two year commitment (Max Loyalty)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Payment Method</label>
              <select
                value={whatIfPayment}
                onChange={(e) => setWhatIfPayment(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Electronic check">Electronic check (Manual / 45% Churn)</option>
                <option value="Bank transfer (automatic)">Bank transfer (Autopay)</option>
                <option value="Credit card (automatic)">Credit card (Autopay)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Tech Support Service</label>
              <select
                value={whatIfTechSupport}
                onChange={(e) => setWhatIfTechSupport(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="No">No Tech Support</option>
                <option value="Yes">Yes (Enrolled in Tech Support)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Online Security Protection</label>
              <select
                value={whatIfSecurity}
                onChange={(e) => setWhatIfSecurity(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="No">No Online Security</option>
                <option value="Yes">Yes (CyberShield Protection)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-[#94A3B8]">
                  Simulated Tenure: <span className="text-cyan-400 font-bold font-mono">{whatIfTenure} mos</span>
                </label>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={whatIfTenure}
                onChange={(e) => setWhatIfTenure(Number(e.target.value))}
                className="w-full accent-indigo-500 h-2 bg-[#0D131F] rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-[#94A3B8]">
                  Monthly Rate: <span className="text-cyan-400 font-bold font-mono">${whatIfMonthly}</span>
                </label>
              </div>
              <input
                type="range"
                min={25}
                max={120}
                value={whatIfMonthly}
                onChange={(e) => setWhatIfMonthly(Number(e.target.value))}
                className="w-full accent-indigo-500 h-2 bg-[#0D131F] rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Real-time What-If Outcome */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0D131F] border border-[#1E293B] shadow-inner space-y-4 text-center">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] font-semibold">
              SIMULATION PROBABILITY DELTA
            </span>

            {simResult && (
              <>
                <div className="flex items-center justify-center gap-4 my-2">
                  <div className="text-left">
                    <span className="text-[10px] text-[#64748B] block uppercase font-medium">Base Risk</span>
                    <span className="text-xl font-bold font-mono text-rose-400">
                      {simResult.original_probability}%
                    </span>
                  </div>

                  <ArrowRight className="w-5 h-5 text-[#64748B]" />

                  <div className="text-left">
                    <span className="text-[10px] text-[#64748B] block uppercase font-medium">Simulated Risk</span>
                    <span
                      className={`text-2xl font-extrabold font-mono ${
                        simResult.new_risk === 'High'
                          ? 'text-rose-400'
                          : simResult.new_risk === 'Medium'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {simResult.new_probability}%
                    </span>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border text-xs font-semibold ${
                    simResult.delta_percentage < 0
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}
                >
                  {simResult.impact_description}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
