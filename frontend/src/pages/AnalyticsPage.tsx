import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { DashboardAnalytics, Customer } from '../types';
import { 
  BarChart3, TrendingDown, DollarSign, Layers, PieChart as PieIcon, 
  ShieldAlert, ArrowUpRight, Zap, RefreshCw, Eye, Lightbulb 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ScatterChart, Scatter, ZAxis 
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [topCustomers, setTopCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      const [dashRes, custRes] = await Promise.all([
        api.getDashboardAnalytics(),
        api.getCustomers({ page: 1, size: 5, sort_by: 'churn_probability', order: 'desc', risk_level: 'CRITICAL' })
      ]);
      setAnalytics(dashRes);
      setTopCustomers(custRes.items || []);
    } catch (err) {
      console.error("Failed to load analytics data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  if (loading || !analytics) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  // Calculate dynamic cohort risk rates
  const monthlyRevenueAtRisk = Math.round(analytics.revenue_at_risk / 12);
  const quarterlyImpact = Math.round(monthlyRevenueAtRisk * 3);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Deep-Dive Prescriptive Churn Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time vulnerability modeling across payment methods, contract terms, and revenue impact
          </p>
        </div>

        <button
          onClick={loadAnalyticsData}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* Financial Revenue Impact Overview Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-500/10 via-rose-500/5 to-transparent border border-rose-500/20 space-y-2">
          <span className="text-xs font-semibold text-rose-500 uppercase tracking-wider">Monthly Revenue Loss Risk</span>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white block">${monthlyRevenueAtRisk.toLocaleString()}</span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">At-risk MRR across critical risk accounts</p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 space-y-2">
          <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Quarterly Revenue Exposure</span>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white block">${quarterlyImpact.toLocaleString()}</span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Q3 projected revenue vulnerability</p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20 space-y-2">
          <span className="text-xs font-semibold text-indigo-500 uppercase tracking-wider">Potential Retention ROI</span>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white block">${Math.round(analytics.revenue_at_risk * 0.42).toLocaleString()}</span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Estimated ARR saved with 42% playbook recovery</p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method Vulnerability Bar Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Payment Method Vulnerability</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Risk probability percentage by billing method</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-pink-500/10 text-pink-500 text-xs font-semibold">
              Live Data
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.payment_analysis}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                <XAxis dataKey="method" stroke="#9CA3AF" fontSize={10} angle={-15} textAnchor="end" height={60} />
                <YAxis stroke="#9CA3AF" fontSize={11} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="risk_rate" fill="#EC4899" radius={[8, 8, 0, 0]} name="Risk Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Contract Vulnerability Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Contract Term Vulnerability</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total accounts vs high-risk accounts ratio</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 text-xs font-semibold">
              Contract Breakdown
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.contract_analysis}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                <XAxis dataKey="contract" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="total" fill="#6366F1" radius={[8, 8, 0, 0]} name="Total Accounts" />
                <Bar dataKey="high_risk" fill="#EF4444" radius={[8, 8, 0, 0]} name="Critical/High Risk" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top At-Risk Accounts Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Top Priority Accounts for Retention Playbook</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Highest churn probability accounts requiring immediate intervention</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-bold">
            P1 Action Required
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase">
              <tr>
                <th className="px-6 py-3">Customer ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Churn Probability</th>
                <th className="px-6 py-3">Contract</th>
                <th className="px-6 py-3">Monthly Spend</th>
                <th className="px-6 py-3">Recommended Playbook</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {topCustomers.map((c, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                  <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-white">{c.customer_id}</td>
                  <td className="px-6 py-3.5 text-slate-700 dark:text-slate-300">{c.name || 'Account'}</td>
                  <td className="px-6 py-3.5">
                    <span className="font-extrabold text-rose-500">{Math.round(c.churn_probability * 100)}%</span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-600 dark:text-slate-400">{c.contract}</td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-white">${c.monthly_charges.toFixed(2)}</td>
                  <td className="px-6 py-3.5 text-indigo-500 font-semibold">{c.recommended_action || '12-Month Annual Lock-in Discount'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
