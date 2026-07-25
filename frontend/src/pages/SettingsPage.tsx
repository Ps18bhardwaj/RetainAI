import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Shield, Server, CheckCircle2, Cpu } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [criticalThreshold, setCriticalThreshold] = useState(75);
  const [highThreshold, setHighThreshold] = useState(50);
  const [mediumThreshold, setMediumThreshold] = useState(25);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('risk_critical_cutoff', criticalThreshold.toString());
    localStorage.setItem('risk_high_cutoff', highThreshold.toString());
    localStorage.setItem('risk_medium_cutoff', mediumThreshold.toString());
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          System & Risk Cutoff Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure model probability risk thresholds, active server parameters, and role permissions
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Churn Risk Probability Threshold Cutoffs</h3>
            <p className="text-xs text-slate-400">Customize classification cutoff percentages applied across all risk meters</p>
          </div>
        </div>

        {saved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Threshold configurations updated and applied globally!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Critical Risk Cutoff (%)</label>
              <span className="font-bold text-rose-500">≥ {criticalThreshold}%</span>
            </div>
            <input
              type="range"
              min="60"
              max="90"
              value={criticalThreshold}
              onChange={(e) => setCriticalThreshold(Number(e.target.value))}
              className="w-full accent-rose-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">High Risk Cutoff (%)</label>
              <span className="font-bold text-amber-500">≥ {highThreshold}%</span>
            </div>
            <input
              type="range"
              min="40"
              max="65"
              value={highThreshold}
              onChange={(e) => setHighThreshold(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Medium Risk Cutoff (%)</label>
              <span className="font-bold text-yellow-500">≥ {mediumThreshold}%</span>
            </div>
            <input
              type="range"
              min="15"
              max="35"
              value={mediumThreshold}
              onChange={(e) => setMediumThreshold(Number(e.target.value))}
              className="w-full accent-yellow-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 transition-all"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl space-y-3 text-xs">
        <h3 className="font-bold text-slate-900 dark:text-white text-sm">System Health & API Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block">User Session</span>
            <span className="font-bold text-slate-900 dark:text-white">{user?.full_name} ({user?.role})</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block">FastAPI Server Engine</span>
            <span className="font-bold text-emerald-500">Online (Port 8001)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
