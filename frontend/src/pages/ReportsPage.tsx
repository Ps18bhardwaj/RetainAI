import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { FileText, Download, FileSpreadsheet, CheckCircle2, ShieldCheck, Filter, Cpu } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingCsv, setLoadingCsv] = useState(false);

  const [activeModel, setActiveModel] = useState<string>('XGBoost');
  const [totalRecords, setTotalRecords] = useState<number>(1000);
  const [riskScope, setRiskScope] = useState<string>('ALL');

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [statsRes, perfRes] = await Promise.all([
          api.getDatasetStats(),
          api.getModelPerformance()
        ]);
        if (statsRes && statsRes.total_customers) setTotalRecords(statsRes.total_customers);
        if (perfRes && perfRes.best_model_name) setActiveModel(perfRes.best_model_name);
      } catch (err) {
        console.error("Failed to fetch report metadata", err);
      }
    };
    fetchMetadata();
  }, []);

  const handleDownload = async (format: 'pdf' | 'csv') => {
    if (format === 'pdf') setLoadingPdf(true);
    else setLoadingCsv(true);

    try {
      const res = await api.downloadReport(format);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `RetainAI_Executive_Report_${riskScope}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Report download failed", err);
    } finally {
      setLoadingPdf(false);
      setLoadingCsv(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Executive Report Generation Center
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Generate dynamically configured C-level PDF executive summaries & full CSV customer dataset exports
        </p>
      </div>

      {/* Dynamic Report Scope Selector */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-lg flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
          <Filter className="w-4 h-4 text-indigo-500" />
          <span>Report Customer Cohort Filter:</span>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={riskScope}
            onChange={(e) => setRiskScope(e.target.value)}
            className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
          >
            <option value="ALL">All Risk Cohorts ({totalRecords} Accounts)</option>
            <option value="CRITICAL">Critical Risk Accounts Only</option>
            <option value="HIGH">High & Critical Risk Accounts</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDF Executive Summary Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Executive C-Level PDF Summary</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Formatted C-level report containing active model benchmark matrices ({activeModel}), top high-risk customer lists, and recommended retention tactics.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Active Model:</span>
                <span className="font-bold text-indigo-500">{activeModel}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Dataset Size:</span>
                <span className="font-bold text-slate-900 dark:text-white">{totalRecords} Records</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownload('pdf')}
            disabled={loadingPdf}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
          >
            <Download className="w-4 h-4" />
            <span>{loadingPdf ? 'Generating PDF...' : 'Download Executive PDF Summary'}</span>
          </button>
        </div>

        {/* CSV Data Export Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Full CSV Dataset Export</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Complete customer dataset with predicted churn probabilities, risk levels, and automated retention recommendations.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Export Format:</span>
                <span className="font-bold text-emerald-500">CSV (.csv)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Includes SHAP & Playbooks:</span>
                <span className="font-bold text-emerald-500">Yes</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownload('csv')}
            disabled={loadingCsv}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
          >
            <Download className="w-4 h-4" />
            <span>{loadingCsv ? 'Exporting CSV...' : 'Export Complete CSV Dataset'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
