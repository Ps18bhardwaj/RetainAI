import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Customer, PaginatedCustomers } from '../types';
import { 
  Search, Filter, Eye, ChevronLeft, ChevronRight, 
  ShieldAlert, ShieldCheck, AlertTriangle, Zap, X, BrainCircuit, Lightbulb 
} from 'lucide-react';
import { ShapWaterfallChart } from '../components/common/ShapWaterfallChart';
import { RetentionActionCard } from '../components/common/RetentionActionCard';
import { RiskMeter } from '../components/common/RiskMeter';
import { motion, AnimatePresence } from 'framer-motion';

export const CustomersPage: React.FC = () => {
  const [data, setData] = useState<PaginatedCustomers | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter & Pagination State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [sortBy, setSortBy] = useState('churn_probability');
  const [order, setOrder] = useState('desc');

  // Selected Customer Slide-Over Drawer
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [explanation, setExplanation] = useState<any | null>(null);
  const [retentionPlan, setRetentionPlan] = useState<any | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers({
        page,
        size: 10,
        search: search || undefined,
        risk_level: riskFilter || undefined,
        sort_by: sortBy,
        order
      });
      setData(res);
    } catch (err) {
      console.error("Failed to load customer risk table", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, search, riskFilter, sortBy, order]);

  const handleInspectCustomer = async (c: Customer) => {
    setSelectedCustomer(c);
    setDrawerLoading(true);
    try {
      const [expRes, retRes] = await Promise.all([
        api.explainCustomer(c.customer_id),
        api.getRetentionRecommendation(c.customer_id)
      ]);
      setExplanation(expRes.explanation);
      setRetentionPlan(retRes.retention_plan);
    } catch (err) {
      console.error("Error inspecting customer drawer", err);
    } finally {
      setDrawerLoading(false);
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'CRITICAL':
        return <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-extrabold font-display shadow-glow-rose">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-extrabold font-display">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-3 py-1 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 text-xs font-extrabold font-display">MEDIUM</span>;
      default:
        return <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold font-display">LOW</span>;
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-white tracking-tight">
            Customer Churn Risk Management
          </h1>
          <p className="text-xs text-slate-400">
            Real-time accounts risk matrix, search filters, and one-click SHAP explainability inspection
          </p>
        </div>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="p-4 rounded-3xl glass-panel border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer ID or name..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-900/80 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold font-display">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400">Risk Filter:</span>
            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
              className="px-3 py-1.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none"
            >
              <option value="">All Cohorts</option>
              <option value="CRITICAL">Critical Risk Only</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none"
            >
              <option value="churn_probability">Churn Probability</option>
              <option value="monthly_charges">Monthly Charges</option>
              <option value="tenure">Tenure Length</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Data Grid Table */}
      <div className="rounded-3xl glass-panel border border-white/10 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 border-b border-white/10 text-slate-400 font-bold font-display uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contract</th>
                <th className="px-6 py-4">Tenure</th>
                <th className="px-6 py-4">Monthly Spend</th>
                <th className="px-6 py-4">Churn Probability</th>
                <th className="px-6 py-4">Risk Badge</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    Loading customer data grid...
                  </td>
                </tr>
              ) : !data || data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No matching customer records found.
                  </td>
                </tr>
              ) : (
                data.items.map((c) => {
                  const probPct = Math.round(c.churn_probability * 100);
                  return (
                    <tr key={c.customer_id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-extrabold font-display text-sm shrink-0 shadow-md">
                            {c.name ? c.name.charAt(0) : 'C'}
                          </div>
                          <div>
                            <span className="font-bold text-white block font-display">{c.name || 'Account'}</span>
                            <span className="text-[11px] text-slate-500 font-mono">{c.customer_id}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-300 font-display">{c.contract}</td>
                      <td className="px-6 py-4 text-slate-300">{c.tenure} months</td>
                      <td className="px-6 py-4 font-bold text-white font-display">${c.monthly_charges.toFixed(2)}</td>

                      <td className="px-6 py-4">
                        <div className="w-36 space-y-1">
                          <div className="flex justify-between text-[11px] font-bold font-display">
                            <span className={probPct >= 75 ? 'text-rose-400' : probPct >= 50 ? 'text-amber-400' : 'text-emerald-400'}>
                              {probPct}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                probPct >= 75 ? 'bg-gradient-to-r from-rose-500 to-red-600' :
                                probPct >= 50 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' :
                                'bg-gradient-to-r from-emerald-500 to-teal-500'
                              }`}
                              style={{ width: `${probPct}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">{getRiskBadge(c.risk_level)}</td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleInspectCustomer(c)}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600 border border-indigo-500/30 hover:border-indigo-500 text-indigo-400 hover:text-white font-bold text-xs font-display transition-all flex items-center gap-1.5 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect SHAP</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {data && (
          <div className="p-4 bg-slate-900/80 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-display">
            <span>
              Showing Page <strong className="text-white">{data.page}</strong> of <strong className="text-white">{data.pages}</strong> ({data.total} Total Customers)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-white/10 hover:bg-slate-700 disabled:opacity-40 transition-all flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <button
                disabled={page >= data.pages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-white/10 hover:bg-slate-700 disabled:opacity-40 transition-all flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Slide-Over Customer Detail & SHAP Drawer */}
      <AnimatePresence>
        {selectedCustomer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xl flex justify-end"
            onClick={() => setSelectedCustomer(null)}
          >
            <motion.div
              initial={{ x: 600 }}
              animate={{ x: 0 }}
              exit={{ x: 600 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full max-w-2xl bg-[#0C101D] h-full border-l border-white/10 shadow-2xl p-6 md:p-8 overflow-y-auto space-y-6 text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-extrabold font-display text-lg shadow-lg">
                    {selectedCustomer.name ? selectedCustomer.name.charAt(0) : 'C'}
                  </div>
                  <div>
                    <h3 className="font-extrabold font-display text-lg text-white">{selectedCustomer.name}</h3>
                    <p className="text-xs text-slate-400 font-mono">ID: {selectedCustomer.customer_id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {drawerLoading ? (
                <div className="py-20 text-center text-slate-500 space-y-3">
                  <BrainCircuit className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
                  <p className="text-xs font-display">Computing SHAP Explainability & Playbook...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Risk Gauge Header Card */}
                  <RiskMeter
                    probability={selectedCustomer.churn_probability}
                    riskLevel={selectedCustomer.risk_level as any}
                  />

                  {/* SHAP Explanation Component */}
                  {explanation && <ShapWaterfallChart explanation={explanation} />}

                  {/* Retention Playbook Component */}
                  {retentionPlan && <RetentionActionCard retentionPlan={retentionPlan} />}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
