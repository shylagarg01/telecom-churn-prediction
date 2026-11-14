import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  User,
  CreditCard,
  Wifi,
  Receipt,
  FileCheck,
  Lightbulb,
} from 'lucide-react';
import { api } from '../services/api';
import { CustomerInput, PredictionResult } from '../types';

export const Predict: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialFormData: CustomerInput = {
    customerID: '',
    gender: 'Female',
    SeniorCitizen: 0,
    Partner: 'No',
    Dependents: 'No',
    tenure: 2,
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
    TotalCharges: 171.0,
  };

  const [formData, setFormData] = useState<CustomerInput>(initialFormData);

  const handleInputChange = (field: keyof CustomerInput, value: any) => {
    const updated = { ...formData, [field]: value };
    // Auto calculate TotalCharges if tenure or MonthlyCharges changes and user hasn't explicitly set it
    if (field === 'tenure' || field === 'MonthlyCharges') {
      const t = field === 'tenure' ? Number(value) : formData.tenure;
      const m = field === 'MonthlyCharges' ? Number(value) : formData.MonthlyCharges;
      updated.TotalCharges = Math.round(t * m * 100) / 100;
    }
    setFormData(updated);
  };

  const loadHighRiskPreset = () => {
    setFormData({
      customerID: 'HIGH-RISK-PRESET',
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
      customerID: 'LOYAL-PRESET',
      gender: 'Female',
      SeniorCitizen: 0,
      Partner: 'Yes',
      Dependents: 'Yes',
      tenure: 62,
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
      TotalCharges: 3980.4,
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

  const steps = [
    { num: 1, title: 'Personal Info', icon: User },
    { num: 2, title: 'Account & Contract', icon: CreditCard },
    { num: 3, title: 'Subscribed Services', icon: Wifi },
    { num: 4, title: 'Billing & Charges', icon: Receipt },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <BrainCircuit className="w-6 h-6 text-primary-light" />
            Customer Churn Prediction Engine
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Evaluate customer subscription profiles with Logistic Regression (Scaled + SMOTE) • 83.6% Recall
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-foreground-subtle hidden md:inline">Quick Presets:</span>
          <button
            type="button"
            onClick={loadHighRiskPreset}
            className="px-3 py-1.5 rounded-lg bg-status-danger/10 hover:bg-status-danger/20 border border-status-danger/30 text-status-danger text-xs font-medium transition-colors"
          >
            High Risk Sample
          </button>
          <button
            type="button"
            onClick={loadLowRiskPreset}
            className="px-3 py-1.5 rounded-lg bg-status-success/10 hover:bg-status-success/20 border border-status-success/30 text-status-success text-xs font-medium transition-colors"
          >
            Low Risk Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setFormData(initialFormData);
              setResult(null);
              setCurrentStep(1);
            }}
            className="p-1.5 rounded-lg bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white transition-colors"
            title="Reset Form"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form (Multi-step) */}
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 shadow-xl">
          {/* Step Progress Indicator */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/80">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              const isPassed = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setCurrentStep(s.num)}
                  className="flex items-center gap-2 group focus:outline-none"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-primary text-white shadow-md shadow-primary/30 border border-primary-light'
                        : isPassed
                        ? 'bg-primary/20 text-primary-light border border-primary/30'
                        : 'bg-background text-foreground-subtle border border-border'
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-4 h-4 text-status-success" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <div className="hidden md:block text-left">
                    <span
                      className={`text-xs font-medium block leading-none ${
                        isCurrent ? 'text-white' : 'text-foreground-subtle'
                      }`}
                    >
                      {s.title}
                    </span>
                    <span className="text-[10px] text-foreground-subtle leading-tight">Step 0{s.num}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-primary-light" />
                  Section A: Personal & Demographic Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Senior Citizen Status</label>
                    <select
                      value={formData.SeniorCitizen}
                      onChange={(e) => handleInputChange('SeniorCitizen', Number(e.target.value))}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value={0}>No (Under 65)</option>
                      <option value={1}>Yes (Senior Citizen 65+)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Partner Status</label>
                    <select
                      value={formData.Partner}
                      onChange={(e) => handleInputChange('Partner', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No (Single)</option>
                      <option value="Yes">Yes (Has Partner)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Dependents</label>
                    <select
                      value={formData.Dependents}
                      onChange={(e) => handleInputChange('Dependents', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No Dependents</option>
                      <option value="Yes">Has Dependents</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Account Information */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary-light" />
                  Section B: Account & Contract Terms
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                      Tenure (Months with Company): <span className="text-white font-mono">{formData.tenure} mos</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={72}
                      value={formData.tenure}
                      onChange={(e) => handleInputChange('tenure', Number(e.target.value))}
                      className="w-full accent-primary h-2 bg-background rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-foreground-subtle mt-1 font-mono">
                      <span>0 mo (New)</span>
                      <span>36 mo</span>
                      <span>72 mo (Loyal)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Contract Type</label>
                    <select
                      value={formData.Contract}
                      onChange={(e) => handleInputChange('Contract', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Month-to-month">Month-to-month (High Attrition Risk)</option>
                      <option value="One year">One year (Moderate Retention)</option>
                      <option value="Two year">Two year (Highest Retention)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Paperless Billing</label>
                    <select
                      value={formData.PaperlessBilling}
                      onChange={(e) => handleInputChange('PaperlessBilling', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Yes">Yes (Paperless e-Billing)</option>
                      <option value="No">No (Mailed Paper Invoices)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">Payment Method</label>
                    <select
                      value={formData.PaymentMethod}
                      onChange={(e) => handleInputChange('PaymentMethod', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Electronic check">Electronic check (Manual / 45% Churn)</option>
                      <option value="Mailed check">Mailed check</option>
                      <option value="Bank transfer (automatic)">Bank transfer (automatic Autopay)</option>
                      <option value="Credit card (automatic)">Credit card (automatic Autopay)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Subscribed Services */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-primary-light" />
                  Section C: Telecommunication & Internet Services
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Phone Service</label>
                    <select
                      value={formData.PhoneService}
                      onChange={(e) => handleInputChange('PhoneService', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Multiple Lines</label>
                    <select
                      value={formData.MultipleLines}
                      onChange={(e) => handleInputChange('MultipleLines', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                      <option value="No phone service">No Phone Service</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Internet Service</label>
                    <select
                      value={formData.InternetService}
                      onChange={(e) => handleInputChange('InternetService', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="Fiber optic">Fiber optic</option>
                      <option value="DSL">DSL</option>
                      <option value="No">No Internet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Online Security</label>
                    <select
                      value={formData.OnlineSecurity}
                      onChange={(e) => handleInputChange('OnlineSecurity', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Online Backup</label>
                    <select
                      value={formData.OnlineBackup}
                      onChange={(e) => handleInputChange('OnlineBackup', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Device Protection</label>
                    <select
                      value={formData.DeviceProtection}
                      onChange={(e) => handleInputChange('DeviceProtection', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Tech Support</label>
                    <select
                      value={formData.TechSupport}
                      onChange={(e) => handleInputChange('TechSupport', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes (Retention Anchor)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Streaming TV</label>
                    <select
                      value={formData.StreamingTV}
                      onChange={(e) => handleInputChange('StreamingTV', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-foreground-muted mb-1">Streaming Movies</label>
                    <select
                      value={formData.StreamingMovies}
                      onChange={(e) => handleInputChange('StreamingMovies', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Billing & Charges */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary-light" />
                  Section D: Billing & Financial Metrics
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                      Monthly Charges ($)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-foreground-subtle">$</span>
                      <input
                        type="number"
                        step="0.05"
                        min="18.0"
                        max="150.0"
                        value={formData.MonthlyCharges}
                        onChange={(e) => handleInputChange('MonthlyCharges', Number(e.target.value))}
                        className="w-full bg-background border border-border rounded-lg pl-7 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                      Total Accumulated Charges ($)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-foreground-subtle">$</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={formData.TotalCharges || ''}
                        onChange={(e) => handleInputChange('TotalCharges', Number(e.target.value))}
                        className="w-full bg-background border border-border rounded-lg pl-7 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                    <span className="text-[10px] text-foreground-subtle mt-1 block">
                      Auto-estimated from Tenure × Monthly Charges
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-foreground-muted mb-1.5">
                      Customer ID Reference (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CUST-2026-A48"
                      value={formData.customerID || ''}
                      onChange={(e) => handleInputChange('customerID', e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-white placeholder-foreground-subtle focus:outline-none focus:border-primary font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Wizard Navigation Buttons */}
            <div className="flex items-center justify-between pt-5 border-t border-border/80">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-4 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-primary/20 flex items-center gap-1.5"
                >
                  Next Step <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-primary to-accent-cyan hover:opacity-90 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-primary/25 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing Churn Hazard...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate Churn Intelligence
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-status-danger/10 border border-status-danger/30 text-status-danger text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Real-time Prediction Report Card */}
        <div className="lg:col-span-5 space-y-4">
          {result ? (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-2xl relative overflow-hidden">
              {/* Risk Banner Accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  result.risk_level === 'High'
                    ? 'bg-status-danger'
                    : result.risk_level === 'Medium'
                    ? 'bg-status-warning'
                    : 'bg-status-success'
                }`}
              />

              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-mono uppercase text-foreground-subtle tracking-wider">
                  PREDICTION REPORT • {result.customer_id}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    result.risk_level === 'High'
                      ? 'bg-status-danger/15 text-status-danger border-status-danger/30'
                      : result.risk_level === 'Medium'
                      ? 'bg-status-warning/15 text-status-warning border-status-warning/30'
                      : 'bg-status-success/15 text-status-success border-status-success/30'
                  }`}
                >
                  {result.risk_level.toUpperCase()} RISK
                </span>
              </div>

              {/* Big Probability Meter */}
              <div className="p-4 rounded-xl bg-background/80 border border-border/80 flex items-center justify-between mb-5">
                <div>
                  <div className="text-xs text-foreground-muted">Estimated Churn Probability</div>
                  <div className="text-3xl font-bold font-mono text-white mt-1">
                    {result.churn_percentage}%
                  </div>
                  <div className="text-[11px] text-foreground-subtle mt-0.5">
                    Model: {result.predicted_label}
                  </div>
                </div>

                <div className="w-16 h-16 rounded-full border-4 border-card flex items-center justify-center relative">
                  <div
                    className={`text-sm font-bold font-mono ${
                      result.risk_level === 'High'
                        ? 'text-status-danger'
                        : result.risk_level === 'Medium'
                        ? 'text-status-warning'
                        : 'text-status-success'
                    }`}
                  >
                    {result.predicted_churn === 1 ? 'CHURN' : 'SAFE'}
                  </div>
                </div>
              </div>

              {/* Key Contributing Drivers */}
              <div className="space-y-2.5 mb-5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-accent-cyan" />
                  Primary Model Drivers
                </h4>
                {result.key_factors.map((kf, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-background/50 border border-border/60 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-white">{kf.display_name}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                          kf.impact === 'Increases Risk'
                            ? 'text-status-danger bg-status-danger/10'
                            : 'text-status-success bg-status-success/10'
                        }`}
                      >
                        {kf.impact}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground-muted">{kf.description}</p>
                  </div>
                ))}
              </div>

              {/* Tailored Retention Playbooks */}
              <div className="space-y-2 pt-3 border-t border-border/80">
                <h4 className="text-xs font-semibold text-status-success flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Recommended Retention Actions
                </h4>
                <ul className="space-y-1.5">
                  {result.retention_actions.map((act, i) => (
                    <li
                      key={i}
                      className="text-xs text-foreground-muted flex items-start gap-2 bg-card-hover/40 p-2 rounded-lg border border-border/40"
                    >
                      <span className="text-primary-light font-bold">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Note */}
              <p className="text-[10px] text-foreground-subtle mt-4 text-center italic">
                * Probability generated by Logistic Regression (Scaled + SMOTE). Persisted to PostgreSQL.
              </p>
            </div>
          ) : (
            <div className="bg-card border border-border border-dashed rounded-2xl p-8 text-center text-foreground-muted flex flex-col items-center justify-center min-h-[380px]">
              <div className="w-12 h-12 rounded-2xl bg-card-hover border border-border flex items-center justify-center mb-3 text-foreground-subtle">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">No Active Prediction</h3>
              <p className="text-xs max-w-xs text-foreground-subtle mb-4">
                Complete the customer configuration wizard on the left or click a quick preset to generate real-time churn intelligence.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={loadHighRiskPreset}
                  className="text-xs text-primary-light hover:underline font-medium"
                >
                  Load High Risk Sample →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
