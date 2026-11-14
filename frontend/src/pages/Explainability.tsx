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

  // Run initial simulation once loaded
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
        <div className="h-28 bg-card rounded-2xl border border-border" />
        <div className="h-96 bg-card rounded-2xl border border-border" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-card border border-border rounded-xl">
        <AlertTriangle className="w-10 h-10 text-status-warning mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">Failed to Load Explainability</h3>
        <p className="text-sm text-foreground-muted mb-4">{error}</p>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-primary-light" />
            Model Explainability & Feature Influence
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Transparent breakdown of model coefficients, risk amplifiers and retention anchors
          </p>
        </div>
      </div>

      {/* Methodology Guide Callout */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-card via-[#152136] to-card border border-border flex items-start gap-3.5 shadow-lg">
        <HelpCircle className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-semibold text-white">Interpreting Model Weights (Log-Odds Impact)</div>
          <p className="text-foreground-muted leading-relaxed">
            Coefficients reflect the standardized log-odds direction in our Logistic Regression model.
            <span className="text-status-danger font-medium"> Positive values (red)</span> increase the likelihood of customer churn.
            <span className="text-status-success font-medium"> Negative values (green)</span> represent protective factors that anchor customer loyalty.
            Model coefficients indicate predictive influence within historical data and should be validated via A/B retention campaigns.
          </p>
        </div>
      </div>

      {/* Global Feature Impact Chart */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Global Feature Importance (Coefficients)</h3>
            <p className="text-xs text-foreground-muted">Top 12 feature weights ranked by absolute magnitude</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-status-danger">
              <span className="w-2.5 h-2.5 rounded bg-status-danger" /> Churn Driver
            </span>
            <span className="flex items-center gap-1.5 text-status-success">
              <span className="w-2.5 h-2.5 rounded bg-status-success" /> Protective Anchor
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
                width={120}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0E1421',
                  borderColor: '#1E293B',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [val, 'Coefficient Weight']}
              />
              <Bar dataKey="coefficient" radius={[0, 4, 4, 0]}>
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
      <div className="bg-card border border-border rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-primary-light" />
              Interactive "What-If" Retention Simulator
            </h3>
            <p className="text-xs text-foreground-muted mt-0.5">
              Simulate how altering customer contract terms, adding Tech Support, or switching payment methods reduces churn hazard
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
            className="px-3 py-1.5 rounded-lg bg-card-hover border border-border text-foreground-muted hover:text-white text-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Simulation
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Controls */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">Contract Type</label>
              <select
                value={whatIfContract}
                onChange={(e) => setWhatIfContract(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
              >
                <option value="Month-to-month">Month-to-month</option>
                <option value="One year">One year commitment</option>
                <option value="Two year">Two year commitment</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">Payment Method</label>
              <select
                value={whatIfPayment}
                onChange={(e) => setWhatIfPayment(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
              >
                <option value="Electronic check">Electronic check (Manual)</option>
                <option value="Bank transfer (automatic)">Bank transfer (Autopay)</option>
                <option value="Credit card (automatic)">Credit card (Autopay)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">Tech Support Add-on</label>
              <select
                value={whatIfTechSupport}
                onChange={(e) => setWhatIfTechSupport(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
              >
                <option value="No">No Tech Support</option>
                <option value="Yes">Yes (Enrolled in Tech Support)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">Online Security Add-on</label>
              <select
                value={whatIfSecurity}
                onChange={(e) => setWhatIfSecurity(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
              >
                <option value="No">No Online Security</option>
                <option value="Yes">Yes (CyberShield Protection)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                Simulated Tenure: <span className="text-white font-mono">{whatIfTenure} months</span>
              </label>
              <input
                type="range"
                min={1}
                max={60}
                value={whatIfTenure}
                onChange={(e) => setWhatIfTenure(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-background rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                Monthly Charge: <span className="text-white font-mono">${whatIfMonthly}</span>
              </label>
              <input
                type="range"
                min={25}
                max={120}
                value={whatIfMonthly}
                onChange={(e) => setWhatIfMonthly(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-background rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Real-time What-If Outcome */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-background/80 border border-border/80 shadow-inner space-y-4 text-center">
            <span className="text-[11px] font-mono uppercase tracking-wider text-foreground-subtle">
              SIMULATION PROBABILITY DELTA
            </span>

            {simResult && (
              <>
                <div className="flex items-center justify-center gap-4 my-2">
                  <div className="text-left">
                    <span className="text-[10px] text-foreground-subtle block">Base Risk</span>
                    <span className="text-xl font-bold font-mono text-status-danger">
                      {simResult.original_probability}%
                    </span>
                  </div>

                  <ArrowRight className="w-5 h-5 text-foreground-subtle" />

                  <div className="text-left">
                    <span className="text-[10px] text-foreground-subtle block">Simulated Risk</span>
                    <span
                      className={`text-2xl font-bold font-mono ${
                        simResult.new_risk === 'High'
                          ? 'text-status-danger'
                          : simResult.new_risk === 'Medium'
                          ? 'text-status-warning'
                          : 'text-status-success'
                      }`}
                    >
                      {simResult.new_probability}%
                    </span>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border text-xs font-medium ${
                    simResult.delta_percentage < 0
                      ? 'bg-status-success/10 border-status-success/30 text-status-success'
                      : 'bg-status-danger/10 border-status-danger/30 text-status-danger'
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
