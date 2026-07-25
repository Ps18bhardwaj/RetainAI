import axios from 'axios';
import { 
  User, AuthState, PaginatedCustomers, Customer, 
  ModelComparisonResponse, SinglePredictionResponse, 
  DashboardAnalytics 
} from '../types';

const API_BASE_URL = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('churn_app_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API Endpoint Helper Methods
export const api = {
  // Auth
  register: (payload: any) => apiClient.post('/auth/register', payload).then(res => res.data),
  login: (payload: any) => apiClient.post('/auth/login', payload).then(res => res.data),
  getMe: () => apiClient.get<User>('/auth/me').then(res => res.data),

  // Customers
  getCustomers: (params?: any) => apiClient.get<PaginatedCustomers>('/customers', { params }).then(res => res.data),
  getCustomerDetails: (id: string) => apiClient.get<Customer>(`/customers/${id}`).then(res => res.data),

  // Dataset & ML Training
  uploadDataset: (fileOrFormData: File | FormData) => {
    let fd = new FormData();
    if (fileOrFormData instanceof FormData) {
      fd = fileOrFormData;
    } else {
      fd.append('file', fileOrFormData);
    }
    return apiClient.post('/dataset/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  getDatasetStats: () => apiClient.get('/dataset/statistics').then(res => res.data),
  trainModels: () => apiClient.post('/model/train').then(res => res.data),
  getModelPerformance: () => apiClient.get<ModelComparisonResponse>('/model/performance').then(res => res.data),

  // Prediction & SHAP Explainability
  predictSingle: (payload: any) => apiClient.post<SinglePredictionResponse>('/predict', payload).then(res => res.data),
  predictBulk: (formData: FormData) => apiClient.post('/predict/bulk', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(res => res.data),
  predictBatch: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/predict/bulk', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  getShapExplanation: (id: string) => apiClient.get(`/explanation/${id}`).then(res => res.data),
  explainCustomer: (id: string) => apiClient.get(`/explanation/${id}`).then(res => res.data),
  getRetentionRecommendation: (id: string) => apiClient.get(`/retention/recommendation/${id}`).then(res => res.data),

  // Analytics
  getDashboardAnalytics: () => apiClient.get<DashboardAnalytics>('/analytics/dashboard').then(res => res.data),
  getChurnTrends: () => apiClient.get('/analytics/churn-trends').then(res => res.data),

  // Reports
  downloadReport: (format: 'pdf' | 'csv') => apiClient.get(`/reports/generate?format=${format}`, {
    responseType: 'blob'
  })
};
