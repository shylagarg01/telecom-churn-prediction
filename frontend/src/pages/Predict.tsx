import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  User,
  CreditCard,
  Wifi,
  Receipt,
  FileCheck,
  Lightbulb,
  ArrowRight,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { CustomerInput, PredictionResult } from '../types';

export const Predict: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialFormData: CustomerInput = {
    customerID: '',
    gender: 'Female',
    SeniorCitizen: 0,
    Partner: 'No',
    Dependents: 'No',
    tenure: 6,
    Contract: 'Month-to-month',
    PaperlessBilling: 'Yes',
    PaymentMethod: 'Electronic check',
    PhoneService: 'Yes',
    MultipleLines: 'No',
    InternetService: 'Fiber optic',
    OnlineSecurity: 'No',
    OnlineBackup: 'No',
    DeviceProtection: 'No',
    TechSupport: 'No',
    StreamingTV: 'Yes',
    StreamingMovies: 'Yes',
    MonthlyCharges: 85.5,
    TotalCharges: 513.0,
  };

  const [formData, setFormData] = useState<CustomerInput>(initialFormData);

  const handleInputChange = (field: keyof CustomerInput, value: any) => {
    const updated = { ...formData, [field]: value };
    if (field === 'tenure' || field === 'MonthlyCharges') {
      const t = field === 'tenure' ? Number(value) : formData.tenure;
      const m = field === 'MonthlyCharges' ? Number(value) : formData.MonthlyCharges;
      updated.TotalCharges = Math.round(t * m * 100) / 100;
    }
    setFormData(updated);
  };

  const loadHighRiskPreset = () => {
    setFormData({
      customerID: 'HIGH-RISK-SAMPLE',
      gender: 'Male',
      SeniorCitizen: 1,
      Partner: 'No',
      Dependents: 'No',
      tenure: 1,
      Contract: 'Month-to-month',
      PaperlessBilling: 'Yes',
      PaymentMethod: 'Electronic check',
      PhoneService: 'Yes',
      MultipleLines: 'No',
      InternetService: 'Fiber optic',
      OnlineSecurity: 'No',
      OnlineBackup: 'No',
      DeviceProtection: 'No',
      TechSupport: 'No',
      StreamingTV: 'Yes',
      StreamingMovies: 'Yes',
      MonthlyCharges: 98.65,
      TotalCharges: 98.65,
    });
    setResult(null);
  };

  const loadLowRiskPreset = () => {
    setFormData({
      customerID: 'LOYAL-ACCOUNT-SAMPLE',
      gender: 'Female',
      SeniorCitizen: 0,
      Partner: 'Yes',
      Dependents: 'Yes',
      tenure: 64,
      Contract: 'Two year',
      PaperlessBilling: 'No',
      PaymentMethod: 'Credit card (automatic)',
      PhoneService: 'Yes',
      MultipleLines: 'Yes',
      InternetService: 'DSL',
      OnlineSecurity: 'Yes',
      OnlineBackup: 'Yes',
      DeviceProtection: 'Yes',
      TechSupport: 'Yes',
      StreamingTV: 'No',
      StreamingMovies: 'No',
      MonthlyCharges: 64.2,
      TotalCharges: 4108.8,
    });
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const pred = await api.predict(formData);
      setResult(pred);
    } catch (err: any) {
      setError(err.message || 'Prediction failed. Please verify API server status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Predict Customer Churn</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Enter subscriber attributes to calculate churn probability and view recommended retention actions.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B] font-medium hidden md:inline">Quick Presets:</span>
          <button
            type="button"
            onClick={loadHighRiskPreset}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold transition-colors"
          >
            High Risk Sample
          </button>
          <button
            type="button"
            onClick={loadLowRiskPreset}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition-colors"
          >
            Loyal Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setFormData(initialFormData);
              setResult(null);
            }}
            className="p-1.5 rounded-xl bg-[#111827] hover:bg-[#162032] border border-[#1E293B] text-[#94A3B8] hover:text-white transition-colors"
            title="Reset Form"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Organized Customer Configuration Form */}
        <div className="lg:col-span-7 bg-[#111827] border border-[#1E293B] rounded-2xl p-6 shadow-2xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Personal & Demographics */}
            <div>
              <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[#1E293B]/80">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    1. Demographic & Household Attributes
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">Subscriber age bracket, household dependents and family profile</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Senior Citizen Status</label>
                  <select
                    value={formData.SeniorCitizen}
                    onChange={(e) => handleInputChange('SeniorCitizen', Number(e.target.value))}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value={0}>No (Under 65)</option>
                    <option value={1}>Yes (Senior Citizen 65+)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Partner Status</label>
                  <select
                    value={formData.Partner}
                    onChange={(e) => handleInputChange('Partner', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No (Single)</option>
                    <option value="Yes">Yes (Has Partner)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Dependents</label>
                  <select
                    value={formData.Dependents}
                    onChange={(e) => handleInputChange('Dependents', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No Dependents</option>
                    <option value="Yes">Has Dependents</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Account Terms & Contract */}
            <div>
              <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[#1E293B]/80">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    2. Subscription Agreement & Contract Terms
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">Commitment duration, payment architecture, and tenure status</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-medium text-[#94A3B8]">
                      Account Tenure: <span className="font-semibold text-cyan-400 font-mono">{formData.tenure} months</span>
                    </label>
                    <span className="text-[11px] text-[#64748B] font-mono">
                      {formData.tenure < 12 ? '⚠️ Early cliff (< 1 yr)' : formData.tenure >= 36 ? '🛡️ Mature (> 3 yrs)' : 'Standard'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={formData.tenure}
                    onChange={(e) => handleInputChange('tenure', Number(e.target.value))}
                    className="w-full accent-indigo-500 h-2 bg-[#0D131F] rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#64748B] mt-1 font-mono">
                    <span>0 mo (New)</span>
                    <span>12 mo</span>
                    <span>24 mo</span>
                    <span>48 mo</span>
                    <span>72 mo (Loyal)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Contract Agreement</label>
                  <select
                    value={formData.Contract}
                    onChange={(e) => handleInputChange('Contract', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Month-to-month">Month-to-month (High Attrition Risk)</option>
                    <option value="One year">One year (Moderate Retention)</option>
                    <option value="Two year">Two year (Maximum Loyalty)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Payment Method</label>
                  <select
                    value={formData.PaymentMethod}
                    onChange={(e) => handleInputChange('PaymentMethod', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Electronic check">Electronic check (Manual / 45% Churn)</option>
                    <option value="Mailed check">Mailed check</option>
                    <option value="Bank transfer (automatic)">Bank transfer (Autopay)</option>
                    <option value="Credit card (automatic)">Credit card (Autopay)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Subscribed Services */}
            <div>
              <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[#1E293B]/80">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Wifi className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    3. Telecommunication & Value-Add Services
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">Network connectivity, lines, and cybersecurity protections</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Phone Service</label>
                  <select
                    value={formData.PhoneService}
                    onChange={(e) => handleInputChange('PhoneService', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Multiple Lines</label>
                  <select
                    value={formData.MultipleLines}
                    onChange={(e) => handleInputChange('MultipleLines', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No phone service">No Phone Service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Internet Technology</label>
                  <select
                    value={formData.InternetService}
                    onChange={(e) => handleInputChange('InternetService', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Fiber optic">Fiber optic (Price Sensitive)</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No Internet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Online Security</label>
                  <select
                    value={formData.OnlineSecurity}
                    onChange={(e) => handleInputChange('OnlineSecurity', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes (Retention Anchor)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Tech Support</label>
                  <select
                    value={formData.TechSupport}
                    onChange={(e) => handleInputChange('TechSupport', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes (Retention Anchor)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Online Backup</label>
                  <select
                    value={formData.OnlineBackup}
                    onChange={(e) => handleInputChange('OnlineBackup', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Device Protection</label>
                  <select
                    value={formData.DeviceProtection}
                    onChange={(e) => handleInputChange('DeviceProtection', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Streaming TV</label>
                  <select
                    value={formData.StreamingTV}
                    onChange={(e) => handleInputChange('StreamingTV', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">Streaming Movies</label>
                  <select
                    value={formData.StreamingMovies}
                    onChange={(e) => handleInputChange('StreamingMovies', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 4: Billing & Financial Metrics */}
            <div>
              <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[#1E293B]/80">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    4. Billing & Financial Metrics
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">Invoicing preference, monthly tariff, and accumulated billing</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Paperless Billing</label>
                  <select
                    value={formData.PaperlessBilling}
                    onChange={(e) => handleInputChange('PaperlessBilling', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes (Paperless Billing)</option>
                    <option value="No">No (Paper Invoices)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Monthly Charges ($)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-[#64748B]">$</span>
                    <input
                      type="number"
                      step="0.05"
                      min="18.0"
                      max="150.0"
                      value={formData.MonthlyCharges}
                      onChange={(e) => handleInputChange('MonthlyCharges', Number(e.target.value))}
                      className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl pl-7 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Total Accumulated Charges ($)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-[#64748B]">$</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.TotalCharges || ''}
                      onChange={(e) => handleInputChange('TotalCharges', Number(e.target.value))}
                      className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl pl-7 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <span className="text-[10px] text-[#64748B] mt-1 block">
                    Auto-estimated from tenure × monthly
                  </span>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Customer Reference Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CUST-2026-X88"
                    value={formData.customerID || ''}
                    onChange={(e) => handleInputChange('customerID', e.target.value)}
                    className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-[#64748B] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Scoring Telemetry via Production Model...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run Churn Risk Intelligence</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Prediction Assessment Report Panel */}
        <div className="lg:col-span-5 space-y-4">
          {result ? (
            <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-5">
              {/* Risk Top Border Accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  result.risk_level === 'High'
                    ? 'bg-rose-500'
                    : result.risk_level === 'Medium'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-[#94A3B8] tracking-wider font-semibold">
                  ASSESSMENT REPORT • {result.customer_id}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    result.risk_level === 'High'
                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      : result.risk_level === 'Medium'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {result.risk_level.toUpperCase()} RISK
                </span>
              </div>

              {/* Main Probability Metric Meter */}
              <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#94A3B8] font-medium">Estimated Churn Probability</div>
                  <div className="text-3xl font-extrabold font-mono text-white mt-1">
                    {result.churn_percentage}%
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">
                    Threshold: <span className="font-mono font-semibold text-white">0.39</span> ({result.predicted_label})
                  </div>
                </div>

                <div
                  className={`w-16 h-16 rounded-full border-4 flex items-center justify-center font-mono text-xs font-bold ${
                    result.risk_level === 'High'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                      : result.risk_level === 'Medium'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  }`}
                >
                  {result.predicted_churn === 1 ? 'CHURN' : 'SAFE'}
                </div>
              </div>

              {/* Primary Contributing Drivers */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
                  Primary Model Drivers (Logistic Weights)
                </h4>
                {result.key_factors.map((kf, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B] text-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-white">{kf.display_name}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                          kf.impact === 'Increases Risk'
                            ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                            : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                        }`}
                      >
                        {kf.impact}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">{kf.description}</p>
                  </div>
                ))}
              </div>

              {/* Recommended Retention Playbooks */}
              <div className="space-y-2 pt-3 border-t border-[#1E293B]">
                <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Recommended Retention Playbooks
                </h4>
                <ul className="space-y-2">
                  {result.retention_actions.map((act, i) => (
                    <li
                      key={i}
                      className="text-xs text-[#94A3B8] flex items-start gap-2 bg-[#0D131F] p-2.5 rounded-xl border border-[#1E293B]"
                    >
                      <span className="text-emerald-400 font-bold leading-none mt-0.5">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[10px] text-[#64748B] text-center pt-2 font-mono">
                Scored with Scikit-learn Logistic Regression (C=0.01, StandardScaler, SMOTE). Stored to PostgreSQL.
              </p>
            </div>
          ) : (
            <div className="bg-[#111827] border border-[#1E293B] border-dashed rounded-2xl p-8 text-center text-[#94A3B8] flex flex-col items-center justify-center min-h-[380px] shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-center mb-3 text-[#64748B]">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">No Active Prediction</h3>
              <p className="text-xs max-w-xs text-[#94A3B8] mb-4">
                Configure subscriber telemetry in the form on the left or select a quick preset to generate real-time churn intelligence.
              </p>
              <button
                type="button"
                onClick={loadHighRiskPreset}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
              >
                Load High Risk Sample <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
