import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ModelPerformance } from '../types';
import { 
  BrainCircuit, Upload, Play, CheckCircle2, Award, 
  BarChart3, FileSpreadsheet, RefreshCw, Sparkles, Layers 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { motion } from 'framer-motion';

export const TrainingPage: React.FC = () => {
  const [datasetStats, setDatasetStats] = useState<any | null>(null);
  const [performance, setPerformance] = useState<ModelPerformance | null>(null);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [message, setMessage] = useState('');

  const loadPageData = async () => {
    try {
      const [statsRes, perfRes] = await Promise.all([
        api.getDatasetStats(),
        api.getModelPerformance()
      ]);
      setDatasetStats(statsRes);
      setPerformance(perfRes);
    } catch (err) {
      console.error("Error loading training page data", err);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    setMessage('');

    try {
      const res = await api.uploadDataset(uploadFile);
      setMessage(`Dataset '${res.filename}' uploaded & models automatically retrained!`);
      loadPageData();
    } catch (err: any) {
      setMessage(err.response?.data?.detail || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleTrainModels = async () => {
    setTraining(true);
    setMessage('');
    try {
      const res = await api.trainModels();
      setMessage(`Pipeline completed! Deployed best model: '${res.best_model_name}'`);
      loadPageData();
    } catch (err: any) {
      setMessage(err.response?.data?.detail || "Training failed.");
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
            AutoML Pipeline & Model Training Center
          </h1>
          <p className="text-xs text-slate-400">
            Train, evaluate, and benchmark XGBoost, Random Forest, Gradient Boosting, and Logistic Regression algorithms
          </p>
        </div>

        <button
          onClick={handleTrainModels}
          disabled={training}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-extrabold text-xs font-display shadow-xl shadow-indigo-500/30 hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2 self-start sm:self-auto"
        >
          <Play className={`w-4 h-4 fill-white ${training ? 'animate-spin' : ''}`} />
          <span>{training ? 'Running AutoML Pipeline...' : 'Train & Benchmark All Models'}</span>
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold font-display flex items-center gap-2 shadow-glow-indigo">
          <Sparkles className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Dataset Dropzone & Stats Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 p-6 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-5">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold font-display text-white text-base">Active Dataset Uploader</h3>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="p-6 border-2 border-dashed border-white/15 rounded-2xl text-center space-y-3 bg-slate-900/40 hover:border-indigo-500/40 transition-all">
              <input
                type="file"
                accept=".csv"
                id="dataset-file"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <label htmlFor="dataset-file" className="cursor-pointer space-y-2 block">
                <Upload className="w-7 h-7 text-indigo-400 mx-auto" />
                <span className="text-xs font-bold font-display text-white block">
                  {uploadFile ? uploadFile.name : 'Select CSV dataset file to ingest'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!uploadFile || uploading}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs font-display shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50"
            >
              {uploading ? 'Ingesting Dataset...' : 'Upload & Sync Dataset'}
            </button>
          </form>
        </div>

        {/* Dataset Summary Metrics Card */}
        {datasetStats && (
          <div className="lg:col-span-6 p-6 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-5">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <Layers className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold font-display text-white text-base">Active Dataset Metadata</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-slate-400 uppercase font-bold">Total Customers</span>
                <span className="text-2xl font-extrabold text-white block font-display">{datasetStats.total_customers}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-slate-400 uppercase font-bold">Features Count</span>
                <span className="text-2xl font-extrabold text-white block font-display">{datasetStats.feature_count}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-slate-400 uppercase font-bold">Missing Values</span>
                <span className="text-2xl font-extrabold text-emerald-400 block font-display">{datasetStats.missing_values}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-slate-400 uppercase font-bold">Churn Class Rate</span>
                <span className="text-2xl font-extrabold text-rose-400 block font-display">{datasetStats.churn_rate}%</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Model Benchmark Matrix */}
      {performance && (
        <div className="p-6 rounded-3xl glass-panel border border-white/10 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="font-bold font-display text-white text-lg">AutoML Model Evaluation Matrix</h3>
              <p className="text-xs text-slate-400">Deployed Best Model: <strong>{performance.best_model_name}</strong></p>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-display shadow-glow-emerald flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>Best Model Deployed</span>
            </span>
          </div>

          {/* Model Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 border-b border-white/10 text-slate-400 font-bold font-display uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Model Algorithm</th>
                  <th className="px-6 py-3.5">Accuracy</th>
                  <th className="px-6 py-3.5">Precision</th>
                  <th className="px-6 py-3.5">Recall</th>
                  <th className="px-6 py-3.5">F1 Score</th>
                  <th className="px-6 py-3.5">ROC-AUC</th>
                  <th className="px-6 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {performance.models.map((m, idx) => (
                  <tr key={idx} className={`hover:bg-white/5 transition-colors ${m.is_active ? 'bg-indigo-600/10' : ''}`}>
                    <td className="px-6 py-4 font-bold text-white font-display flex items-center gap-2">
                      <span>{m.model_name}</span>
                      {m.is_active && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-mono">
                          BEST ACTIVE
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-display font-semibold">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-slate-300 font-display font-semibold">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-slate-300 font-display font-semibold">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-slate-300 font-display font-semibold">{(m.f1_score * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 font-extrabold text-indigo-400 font-display">{(m.roc_auc * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-right">
                      {m.is_active ? (
                        <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                          Active Serving
                        </span>
                      ) : (
                        <span className="text-slate-500">Benchmark</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Model Accuracy vs ROC-AUC Bar Chart */}
          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performance.models}>
                <CartesianGrid strokeDasharray="3 3" stroke="#182038" opacity={0.5} />
                <XAxis dataKey="model_name" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} domain={[0, 1]} />
                <Tooltip contentStyle={{ backgroundColor: '#0C101D', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="accuracy" fill="#6366F1" radius={[8, 8, 0, 0]} name="Accuracy" />
                <Bar dataKey="roc_auc" fill="#8B5CF6" radius={[8, 8, 0, 0]} name="ROC-AUC Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
