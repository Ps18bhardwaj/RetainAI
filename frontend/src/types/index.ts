export type Role = 'Admin' | 'Analyst';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Customer {
  id: number;
  customer_id: string;
  name?: string;
  gender: string;
  senior_citizen: number;
  partner: string;
  dependents: string;
  tenure: number;
  phone_service: string;
  multiple_lines: string;
  internet_service: string;
  online_security: string;
  online_backup: string;
  device_protection: string;
  tech_support: string;
  streaming_tv: string;
  streaming_movies: string;
  contract: string;
  paperless_billing: string;
  payment_method: string;
  monthly_charges: number;
  total_charges: number;
  support_tickets?: number;
  usage_frequency?: string;
  churn: number;
  churn_probability: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommended_action?: string;
  created_at: string;
}

export interface PaginatedCustomers {
  total: number;
  page: number;
  size: number;
  pages: number;
  items: Customer[];
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix?: number[][];
  roc_curve?: { fpr: number; tpr: number }[];
}

export interface TrainedModelPerformance {
  model_name: string;
  model_type: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  is_active: boolean;
}

export interface ModelComparisonResponse {
  best_model_name: string;
  models: TrainedModelPerformance[];
}

export type ModelPerformance = ModelComparisonResponse;

export interface ShapFactor {
  feature: string;
  impact: number;
  description: string;
}

export interface ShapWaterfallItem {
  name: string;
  value: number;
  accumulated: number;
}

export interface ShapExplanation {
  base_value: number;
  prediction_value?: number;
  positive_factors: ShapFactor[];
  negative_factors: ShapFactor[];
  waterfall_data: ShapWaterfallItem[];
}

export interface RecommendationItem {
  action: string;
  expected_impact: string;
  priority: string;
  category: string;
  estimated_retention_boost: string;
  details: string;
}

export interface RetentionPlan {
  primary_recommendation: string;
  expected_impact: string;
  priority: string;
  all_recommendations: RecommendationItem[];
}

export interface SinglePredictionResponse {
  customer_id: string;
  churn_probability: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  model_confidence: number;
  prediction: {
    churn_probability: number;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    risk_score: number;
    confidence: number;
    model_used: string;
  };
  explanation: ShapExplanation;
  retention_plan: RetentionPlan;
}

export interface DashboardAnalytics {
  total_customers: number;
  churn_rate: number;
  active_customers: number;
  high_risk_customers: number;
  revenue_at_risk: number;
  churn_distribution: { name: string; value: number; color: string }[];
  risk_distribution: { category: string; count: number; percentage: number }[];
  churn_trends: { month: string; churned: number; retained: number }[];
  contract_analysis: { contract: string; total: number; high_risk: number; risk_rate: number }[];
  payment_analysis: { method: string; total: number; high_risk: number; risk_rate: number }[];
  feature_importance: { feature: string; importance: number; category: string }[];
}
