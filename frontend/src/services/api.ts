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
  AuthResponse,
  User,
  DemoAccount,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('churniq_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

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
  // Authentication & RBAC
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse<AuthResponse>(res);
    localStorage.setItem('churniq_token', data.access_token);
    localStorage.setItem('churniq_user', JSON.stringify(data.user));
    return data;
  },

  register: async (email: string, password: string, fullName: string, role: string): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: fullName, role }),
    });
    const data = await handleResponse<AuthResponse>(res);
    localStorage.setItem('churniq_token', data.access_token);
    localStorage.setItem('churniq_user', JSON.stringify(data.user));
    return data;
  },

  getMe: async (): Promise<User> => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<User>(res);
  },

  getDemoAccounts: async (): Promise<{ notice?: string; accounts: DemoAccount[] }> => {
    const res = await fetch(`${API_BASE}/auth/demo-accounts`);
    return handleResponse(res);
  },

  forgotPassword: async (email: string): Promise<{ status: string; message: string; reset_token?: string }> => {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  resetPassword: async (token: string, newPassword: string): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password: newPassword }),
    });
    return handleResponse(res);
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    return handleResponse(res);
  },

  updateProfile: async (fullName: string): Promise<User> => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ full_name: fullName }),
    });
    const updatedUser = await handleResponse<User>(res);
    localStorage.setItem('churniq_user', JSON.stringify(updatedUser));
    return updatedUser;
  },

  logout: () => {
    localStorage.removeItem('churniq_token');
    localStorage.removeItem('churniq_user');
  },

  getCurrentUser: (): User | null => {
    const saved = localStorage.getItem('churniq_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  },

  // Health
  getHealth: async (): Promise<{ status: string; version: string; database: string }> => {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse(res);
  },

  // Dashboard
  getSummary: async (): Promise<DashboardSummary> => {
    const res = await fetch(`${API_BASE}/dashboard/summary`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getChurnDistribution: async (): Promise<ChurnDistributionData> => {
    const res = await fetch(`${API_BASE}/dashboard/churn-distribution`, {
      headers: getAuthHeaders(),
    });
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

    const res = await fetch(`${API_BASE}/customers?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getCustomerById: async (id: string): Promise<CustomerRecord> => {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      headers: getAuthHeaders(),
    });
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
      headers: getAuthHeaders(),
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

    const res = await fetch(`${API_BASE}/predictions?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getPredictionDetail: async (id: string): Promise<PredictionResult> => {
    const res = await fetch(`${API_BASE}/predictions/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  deletePrediction: async (id: string): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/predictions/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  exportPredictionsCsvUrl: () => `${API_BASE}/predictions/export/csv`,

  // Models
  getModelPerformance: async (): Promise<ModelPerformanceResponse> => {
    const res = await fetch(`${API_BASE}/models/performance`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  // Explainability
  getExplainability: async (): Promise<ExplainabilityResponse> => {
    const res = await fetch(`${API_BASE}/explainability`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  simulateWhatIf: async (
    customer: CustomerInput,
    modifications: Record<string, any>
  ): Promise<WhatIfResponse> => {
    const res = await fetch(`${API_BASE}/explainability/what-if`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ customer, modifications }),
    });
    return handleResponse(res);
  },

  // Insights
  getBusinessInsights: async (): Promise<BusinessInsightsResponse> => {
    const res = await fetch(`${API_BASE}/insights`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  firstLoginChangePassword: async (newPassword: string): Promise<{ status: string; message: string; user: User }> => {
    const res = await fetch(`${API_BASE}/auth/first-login-change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ new_password: newPassword }),
    });
    const data = await handleResponse<{ status: string; message: string; user: User }>(res);
    if (data.user) {
      localStorage.setItem('churniq_user', JSON.stringify(data.user));
    }
    return data;
  },

  // Settings
  getThreshold: async (): Promise<{ threshold: number; default_threshold: number }> => {
    const res = await fetch(`${API_BASE}/settings/threshold`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  updateThreshold: async (threshold: number): Promise<{ threshold: number; status: string }> => {
    const res = await fetch(`${API_BASE}/settings/threshold`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ threshold }),
    });
    return handleResponse(res);
  },

  // Dedicated Admin API Suite
  getAdminOverview: async (): Promise<any> => {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getAdminUsers: async (params?: {
    search?: string;
    role?: string;
    is_active?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<any> => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.role) query.set('role', params.role);
    if (params?.is_active !== undefined) query.set('is_active', String(params.is_active));
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const res = await fetch(`${API_BASE}/admin/users?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  updateUserRole: async (userId: string, role: string): Promise<any> => {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ role }),
    });
    return handleResponse(res);
  },

  updateUserStatus: async (userId: string, isActive: boolean): Promise<any> => {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ is_active: isActive }),
    });
    return handleResponse(res);
  },

  getAdminPredictions: async (params?: {
    search?: string;
    risk_level?: string;
    page?: number;
    page_size?: number;
  }): Promise<any> => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.risk_level) query.set('risk_level', params.risk_level);
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const res = await fetch(`${API_BASE}/admin/predictions?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getAdminSystem: async (): Promise<any> => {
    const res = await fetch(`${API_BASE}/admin/system`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },
};
