export type UserRoleType = 'SUPER_ADMIN' | 'ADMIN' | 'ANALYST' | 'VIEWER' | string;

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRoleType;
  is_active?: boolean;
  must_change_password?: boolean;
  created_at?: string;
  last_login?: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DemoAccount {
  role: string;
  email: string;
  password?: string;
  name: string;
  note?: string;
  badge?: string;
  description?: string;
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
  key_factors: KeyFactor[];
  retention_actions: string[];
  created_at?: string;
}

export interface PredictionHistoryItem {
  id: string;
  customer_id: string;
  predicted_churn: number;
  churn_probability: number;
  risk_level: string;
  contract: string;
  monthly_charges: number;
  created_at: string;
}

export interface DashboardSummary {
  total_customers: number;
  churned_customers: number;
  active_customers: number;
  overall_churn_rate: number;
  churn_rate?: number;
  average_monthly_charges: number;
  avg_monthly_charges?: number;
  high_risk_customers_count: number;
  monthly_revenue_at_risk: number;
  avg_tenure_months: number;
  total_monthly_revenue?: number;
  estimated_annual_leakage?: number;
}

export interface CategoricalCount {
  category: string;
  total: number;
  churned: number;
  churn_rate: number;
}

export interface ChurnDistributionData {
  churn_vs_active: { name: string; value: number }[];
  by_contract: CategoricalCount[];
  by_internet: CategoricalCount[];
  by_payment: CategoricalCount[];
  by_senior: CategoricalCount[];
  by_tenure: { bracket: string; total: number; churn_rate: number }[];
  by_monthly_charges: { bracket: string; total: number; churn_rate: number }[];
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
  total_records: number;
  page: number;
  page_size: number;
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
  champion_model: string;
  calibrated_threshold: number;
  primary_metric: string;
  models: ModelMetric[];
}

export interface FeatureImportance {
  feature: string;
  display_name: string;
  coefficient: number;
  impact: string;
  category: string;
}

export interface ExplainabilityResponse {
  model_type: string;
  global_feature_importance: FeatureImportance[];
  top_risk_drivers: FeatureImportance[];
  top_retention_anchors: FeatureImportance[];
}

export interface WhatIfResponse {
  original_probability: number;
  new_probability: number;
  original_risk: string;
  new_risk: string;
  delta_percentage: number;
  impact_description: string;
}

export interface BusinessFinding {
  id: string;
  title: string;
  statistic: string;
  metric_label: string;
  severity: 'critical' | 'high' | 'positive';
  summary: string;
  recommendation: string;
  data_points?: { category: string; churn_rate?: number; avg_price?: number; total?: number }[];
}

export interface BusinessInsightsResponse {
  total_analyzed_customers: number;
  findings: BusinessFinding[];
}

// Admin Section Interfaces
export interface AdminOverviewResponse {
  user_statistics: {
    total_registered_users: number;
    active_users: number;
    suspended_users: number;
    roles_breakdown: Record<string, number>;
  };
  prediction_statistics: {
    total_predictions: number;
    recent_predictions_24h: number;
    risk_distributions: {
      High: number;
      Medium: number;
      Low: number;
    };
  };
  system_health: {
    api_status: string;
    database_status: string;
    database_dialect: string;
    production_champion: string;
    calibrated_threshold: number;
    server_timestamp: string;
  };
}

export interface AdminUserItem {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
  last_login?: string | null;
}

export interface AdminUsersResponse {
  total_records: number;
  page: number;
  page_size: number;
  total_pages: number;
  users: AdminUserItem[];
}

export interface AdminPredictionsResponse {
  total_records: number;
  page: number;
  page_size: number;
  total_pages: number;
  predictions: {
    id: string;
    customer_id: string;
    predicted_churn: number;
    churn_probability: number;
    risk_level: string;
    contract: string;
    monthly_charges: number;
    created_by: string;
    created_at: string;
  }[];
}

export interface AdminSystemDiagnostics {
  microservice: string;
  version: string;
  database: {
    engine: string;
    connected: boolean;
    url_driver: string;
  };
  model_runtime: {
    champion_model: string;
    regularization: string;
    scaling: string;
    feature_dimension: number;
    calibrated_threshold: number;
    test_recall: string;
    status: string;
  };
  configuration: {
    environment: string;
    token_algorithm: string;
    has_argon2: boolean;
    cors_origins_count: number;
  };
}
