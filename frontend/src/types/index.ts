export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'analyst' | 'viewer';
  created_at?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DemoAccount {
  role: 'admin' | 'analyst' | 'viewer';
  email: string;
  password: string;
  name: string;
  badge: string;
  description: string;
}

export interface CustomerInput {
  gender: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges?: number;
  customerID?: string;
}

export interface KeyFactor {
  feature: string;
  display_name: string;
  impact: string;
  coefficient: number;
  description: string;
}

export interface PredictionResult {
  id: string;
  customer_id: string;
  predicted_churn: number;
  predicted_label: string;
  churn_probability: number;
  churn_percentage: number;
  risk_level: 'Low' | 'Medium' | 'High';
  model_name: string;
  model_version: string;
  key_factors: KeyFactor[];
  retention_actions: string[];
  customer_summary: Record<string, any>;
  created_at: string;
}

export interface PredictionHistoryItem {
  id: string;
  customer_id: string;
  predicted_churn: number;
  predicted_label: string;
  churn_probability: number;
  risk_level: 'Low' | 'Medium' | 'High';
  monthly_charges: number;
  tenure: number;
  contract: string;
  created_at: string;
}

export interface DashboardSummary {
  total_customers: number;
  churned_customers: number;
  active_customers: number;
  overall_churn_rate: number;
  average_monthly_charges: number;
  high_risk_customers_count: number;
  monthly_revenue_at_risk: number;
  avg_tenure_months: number;
}

export interface DistributionCategory {
  category: string;
  total: number;
  churned: number;
  active: number;
  churn_rate: number;
}

export interface ChurnDistributionData {
  churn_vs_active: { name: string; value: number; color: string }[];
  by_contract: DistributionCategory[];
  by_internet: DistributionCategory[];
  by_payment: DistributionCategory[];
  by_senior: DistributionCategory[];
  by_tenure: DistributionCategory[];
  by_monthly_charges: DistributionCategory[];
}

export interface CustomerRecord {
  customerID: string;
  gender: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges: number;
  Churn: string;
}

export interface CustomerListResponse {
  page: number;
  page_size: number;
  total_records: number;
  total_pages: number;
  customers: CustomerRecord[];
}

export interface ModelMetric {
  id: string;
  name: string;
  algorithm: string;
  technique: string;
  accuracy: number;
  recall: number;
  precision: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: number[][];
  is_selected: boolean;
  notes?: string;
}

export interface ModelPerformanceResponse {
  models: ModelMetric[];
  documented_benchmarks: {
    model: string;
    accuracy: number;
    recall: number;
    is_selected?: boolean;
  }[];
  selected_model_id: string;
  primary_metric: string;
  selection_rationale: string;
}

export interface FeatureImportanceItem {
  feature: string;
  display_name: string;
  coefficient: number;
  impact: string;
  abs_importance: number;
  rf_importance: number;
}

export interface ExplainabilityResponse {
  global_feature_importance: FeatureImportanceItem[];
  churn_drivers: FeatureImportanceItem[];
  protective_factors: FeatureImportanceItem[];
  interpretability_guide: {
    model_type: string;
    interpretation: string;
    correlation_vs_causation_note: string;
  };
}

export interface BusinessFinding {
  id: string;
  title: string;
  statistic: string;
  metric_label: string;
  severity: 'critical' | 'high' | 'medium' | 'positive';
  summary: string;
  recommendation: string;
  data_points: any[];
}

export interface BusinessInsightsResponse {
  insights_count: number;
  total_analyzed_customers: number;
  findings: BusinessFinding[];
}

export interface WhatIfResponse {
  original_probability: number;
  original_risk: string;
  new_probability: number;
  new_risk: string;
  delta_percentage: number;
  impact_description: string;
  modified_features: Record<string, any>;
}
