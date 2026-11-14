import {
  CustomerInput,
  PredictionResult,
  PredictionHistoryItem,
  DashboardSummary,
  ChurnDistributionData,
  CustomerListResponse,
  CustomerRecord,
  ModelPerformanceResponse,
  ExplainabilityResponse,
  BusinessInsightsResponse,
  WhatIfResponse,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorDetail = 'Network request failed';
    try {
      const err = await res.json();
      errorDetail = err.detail || err.message || JSON.stringify(err);
    } catch {
      errorDetail = `Status code: ${res.status} ${res.statusText}`;
    }
    throw new Error(errorDetail);
  }
  return res.json();
}

export const api = {
  // Health
  getHealth: async (): Promise<{ status: string; version: string; database: string }> => {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse(res);
  },

  // Dashboard
  getSummary: async (): Promise<DashboardSummary> => {
    const res = await fetch(`${API_BASE}/dashboard/summary`);
    return handleResponse(res);
  },

  getChurnDistribution: async (): Promise<ChurnDistributionData> => {
    const res = await fetch(`${API_BASE}/dashboard/churn-distribution`);
    return handleResponse(res);
  },

  // Customers
  getCustomers: async (params: {
    page?: number;
    page_size?: number;
    search?: string;
    churn?: string;
    contract?: string;
    internet_service?: string;
    min_tenure?: number;
    max_tenure?: number;
    min_monthly?: number;
    max_monthly?: number;
    sort_by?: string;
    sort_order?: string;
  }): Promise<CustomerListResponse> => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', params.page.toString());
    if (params.page_size) query.set('page_size', params.page_size.toString());
    if (params.search) query.set('search', params.search);
    if (params.churn) query.set('churn', params.churn);
    if (params.contract) query.set('contract', params.contract);
    if (params.internet_service) query.set('internet_service', params.internet_service);
    if (params.min_tenure !== undefined) query.set('min_tenure', params.min_tenure.toString());
    if (params.max_tenure !== undefined) query.set('max_tenure', params.max_tenure.toString());
    if (params.min_monthly !== undefined) query.set('min_monthly', params.min_monthly.toString());
    if (params.max_monthly !== undefined) query.set('max_monthly', params.max_monthly.toString());
    if (params.sort_by) query.set('sort_by', params.sort_by);
    if (params.sort_order) query.set('sort_order', params.sort_order);

    const res = await fetch(`${API_BASE}/customers?${query.toString()}`);
    return handleResponse(res);
  },

  getCustomerById: async (id: string): Promise<CustomerRecord> => {
    const res = await fetch(`${API_BASE}/customers/${id}`);
    return handleResponse(res);
  },

  exportCustomersCsvUrl: (params?: { search?: string; churn?: string; contract?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.churn) query.set('churn', params.churn);
    if (params?.contract) query.set('contract', params.contract);
    return `${API_BASE}/customers/export/csv?${query.toString()}`;
  },

  // Predict
  predict: async (data: CustomerInput): Promise<PredictionResult> => {
    const res = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  getPredictions: async (params?: {
    page?: number;
    page_size?: number;
    risk?: string;
    search?: string;
  }): Promise<{
    page: number;
    page_size: number;
    total_records: number;
    total_pages: number;
    predictions: PredictionHistoryItem[];
  }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', params.page.toString());
    if (params?.page_size) query.set('page_size', params.page_size.toString());
    if (params?.risk) query.set('risk', params.risk);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`${API_BASE}/predictions?${query.toString()}`);
    return handleResponse(res);
  },

  getPredictionDetail: async (id: string): Promise<PredictionResult> => {
    const res = await fetch(`${API_BASE}/predictions/${id}`);
    return handleResponse(res);
  },

  deletePrediction: async (id: string): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/predictions/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  exportPredictionsCsvUrl: () => `${API_BASE}/predictions/export/csv`,

  // Models
  getModelPerformance: async (): Promise<ModelPerformanceResponse> => {
    const res = await fetch(`${API_BASE}/models/performance`);
    return handleResponse(res);
  },

  // Explainability
  getExplainability: async (): Promise<ExplainabilityResponse> => {
    const res = await fetch(`${API_BASE}/explainability`);
    return handleResponse(res);
  },

  simulateWhatIf: async (
    customer: CustomerInput,
    modifications: Record<string, any>
  ): Promise<WhatIfResponse> => {
    const res = await fetch(`${API_BASE}/explainability/what-if`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, modifications }),
    });
    return handleResponse(res);
  },

  // Insights
  getBusinessInsights: async (): Promise<BusinessInsightsResponse> => {
    const res = await fetch(`${API_BASE}/insights`);
    return handleResponse(res);
  },
};
