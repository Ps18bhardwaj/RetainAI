import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { SinglePredictionResponse } from '../types';
import { 
  Cpu, Sparkles, RefreshCw, Upload, FileSpreadsheet, CheckCircle2, 
  BrainCircuit, Sliders, DollarSign, Calendar, LifeBuoy, CreditCard, User, Layers 
} from 'lucide-react';
import { RiskMeter } from '../components/common/RiskMeter';
import { ShapWaterfallChart } from '../components/common/ShapWaterfallChart';
import { RetentionActionCard } from '../components/common/RetentionActionCard';
import { motion } from 'framer-motion';

export const PredictorPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');

  // Input Simulation Controls
  const [tenure, setTenure] = useState(6);
  const [monthlyCharges, setMonthlyCharges] = useState(75.0);
  const [contract, setContract] = useState('Month-to-month');
  const [internetService, setInternetService] = useState('Fiber optic');
  const [supportTickets, setSupportTickets] = useState(3);
  const [techSupport, setTechSupport] = useState('No');
  const [paymentMethod, setPaymentMethod] = useState('Electronic check');
  const [gender, setGender] = useState('Female');
  const [seniorCitizen, setSeniorCitizen] = useState(0);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SinglePredictionResponse | null>(null);

  // Bulk Prediction State
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState<any | null>(null);
  const [bulkError, setBulkError] = useState('');

  // Fetch dataset stats on mount to adapt slider defaults dynamically
  useEffect(() => {
    const initStats = async () => {
      try {
        const stats = await api.getDatasetStats();
        if (stats) {
          if (stats.contract_distribution) {
            const topContract = Object.keys(stats.contract_distribution)[0];
            if (topContract) setContract(topContract);
          }
          if (stats.payment_distribution) {
            const topPayment = Object.keys(stats.payment_distribution)[0];
            if (topPayment) setPaymentMethod(topPayment);
          }
        }
      } catch (err) {
        console.error("Error loading initial stats for studio", err);
      }
    };
    initStats();
  }, []);

  const handlePredictSingle = async () => {
    setLoading(true);
    try {
      const res = await api.predictSingle({
        customer_id: 'SIMULATION-STUDIO',
        tenure,
        monthly_charges: monthlyCharges,
        total_charges: tenure * monthlyCharges,
        contract,
        internet_service: internetService,
        support_tickets: supportTickets,
        tech_support: techSupport,
        payment_method: paymentMethod,
        gender,
        senior_citizen: seniorCitizen,
        partner: 'No',
        dependents: 'No',
        phone_service: 'Yes',
        multiple_lines: 'No',
        online_security: 'No',
        online_backup: 'No',
        device_protection: 'No',
        streaming_tv: 'No',
        streaming_movies: 'No',
        paperless_billing: 'Yes'
      });
      setResult(res);
    } catch (err) {
      console.error("Prediction failed", err);
    } finally {
      setLoading(false);
    }
  };

  // Run initial prediction on mount
  useEffect(() => {
    handlePredictSingle();
  }, []);

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkFile) return;
    setBulkLoading(true);
    setBulkError('');

    try {
      const res = await api.predictBatch(bulkFile);
      setBulkResult(res);
    } catch (err: any) {
      setBulkError(err.response?.data?.detail || "Bulk prediction failed.");
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
            Real-Time Predictor Studio & Simulator
          </h1>
          <p className="text-xs text-slate-400">
            Simulate customer attribute changes, score churn risk in real-time, and inspect SHAP factors
          </p>
        </div>

        {/* Studio Mode Selector */}
        <div className="p-1 rounded-2xl glass-panel border border-white/10 flex items-center gap-1 text-xs font-bold font-display self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('single')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'single'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Interactive Simulator</span>
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'bulk'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Bulk CSV Scoring</span>
          </button>
        </div>
      </div>

      {activeTab === 'single' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Grouped Simulation Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold font-display text-white text-base">Customer Attributes Control</h3>
                </div>
                <button
                  onClick={handlePredictSingle}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs font-display transition-all flex items-center gap-1.5 shadow-md shadow-indigo-500/25 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Run Prediction</span>
                </button>
              </div>

              {/* Slider 1: Tenure */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    <span>Tenure Length (Months)</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 font-bold font-display border border-indigo-500/20">
                    {tenure} Months
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="72"
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              {/* Slider 2: Monthly Charges */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-purple-400" />
                    <span>Monthly Charges ($)</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-purple-500/10 text-purple-400 font-bold font-display border border-purple-500/20">
                    ${monthlyCharges} / mo
                  </span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="150"
                  value={monthlyCharges}
                  onChange={(e) => setMonthlyCharges(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>

              {/* Slider 3: Support Tickets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-rose-400" />
                    <span>Support Ticket Volume</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-400 font-bold font-display border border-rose-500/20">
                    {supportTickets} Tickets
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={supportTickets}
                  onChange={(e) => setSupportTickets(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              {/* Dropdown Selects */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold font-display">
                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Contract Term</label>
                  <select
                    value={contract}
                    onChange={(e) => setContract(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Electronic check">Electronic check</option>
                    <option value="Mailed check">Mailed check</option>
                    <option value="Bank transfer (automatic)">Bank transfer</option>
                    <option value="Credit card (automatic)">Credit card</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Internet Service</label>
                  <select
                    value={internetService}
                    onChange={(e) => setInternetService(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No Internet</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Tech Support Plan</label>
                  <select
                    value={techSupport}
                    onChange={(e) => setTechSupport(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No Support Plan</option>
                    <option value="Yes">Tech Support Active</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Output Cards */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                {/* Risk Gauge Radial Meter */}
                <RiskMeter
                  probability={result.churn_probability}
                  riskLevel={result.risk_level as any}
                  confidence={result.model_confidence}
                />

                {/* SHAP Explanation */}
                <ShapWaterfallChart explanation={result.explanation} />

                {/* Prescriptive Retention Playbook */}
                <RetentionActionCard retentionPlan={result.retention_plan} />
              </motion.div>
            ) : (
              <div className="p-16 rounded-3xl glass-panel border border-white/10 text-center space-y-4">
                <BrainCircuit className="w-12 h-12 text-indigo-400 animate-pulse mx-auto" />
                <p className="text-sm font-bold font-display text-white">Adjust attributes and click Run Prediction</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Bulk CSV Upload Tab */
        <div className="max-w-3xl mx-auto p-8 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-3xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mx-auto">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold font-display text-white text-xl">Batch Customer CSV Scoring</h3>
            <p className="text-xs text-slate-400">
              Upload a bulk CSV dataset file containing customer records for instant batch scoring
            </p>
          </div>

          <form onSubmit={handleBulkUpload} className="space-y-6">
            <div className="p-8 border-2 border-dashed border-white/15 rounded-3xl text-center space-y-4 hover:border-indigo-500/50 transition-all bg-slate-900/40">
              <input
                type="file"
                accept=".csv"
                id="bulk-file"
                onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <label htmlFor="bulk-file" className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 text-indigo-400 mx-auto" />
                <span className="text-xs font-bold font-display text-white block">
                  {bulkFile ? bulkFile.name : 'Click to select CSV customer dataset'}
                </span>
                <span className="text-[11px] text-slate-500 block">Supports standard Telco Churn schema</span>
              </label>
            </div>

            {bulkError && <p className="text-xs font-bold text-rose-400 text-center">{bulkError}</p>}

            <button
              type="submit"
              disabled={!bulkFile || bulkLoading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-extrabold text-xs font-display shadow-xl shadow-indigo-500/30 hover:scale-[1.01] transition-all disabled:opacity-50"
            >
              {bulkLoading ? 'Processing Batch Scoring...' : 'Execute Batch Churn Scoring'}
            </button>
          </form>

          {bulkResult && (
            <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold font-display text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Batch scoring complete for {bulkResult.total_processed} accounts!</span>
              </div>
              <p className="text-slate-300">High Risk Count: <strong>{bulkResult.high_risk_count}</strong></p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
