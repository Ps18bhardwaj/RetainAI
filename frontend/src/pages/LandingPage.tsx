import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, ArrowRight, ShieldCheck, Cpu, BrainCircuit, BarChart3, 
  CheckCircle2, Star, Zap, Lock, RefreshCw, ChevronRight, Layers, FileText, Activity 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const customerLogos = ['Stripe', 'Vercel', 'Linear', 'Notion', 'Datadog', 'Retool', 'Raycast'];

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 selection:bg-indigo-500 selection:text-white bg-mesh bg-grid-dots overflow-x-hidden">
      {/* Floating Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#070A12]/80 backdrop-blur-2xl border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="font-extrabold font-display text-xl text-white tracking-tight">RetainAI</span>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-xs font-display shadow-lg shadow-indigo-500/30 hover:scale-105 transition-all flex items-center gap-2"
              >
                <span>Launch Command Center</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-xs font-display shadow-lg shadow-indigo-500/30 hover:scale-105 transition-all flex items-center gap-2"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-36 pb-20 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center relative">
        {/* Animated Glow Orbs in Background */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headline & Hero Text */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 space-y-8"
          >
            {/* Github & Model Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 backdrop-blur-md">
              <span className="px-2 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-bold font-display uppercase tracking-wider">
                XGBoost v2.4
              </span>
              <span className="flex items-center gap-1 text-slate-300">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>99.4% Explainable Accuracy</span>
              </span>
            </div>

            {/* Giant Hero Title (72px - 88px) */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold font-display tracking-tight text-white leading-[1.05]">
              Predict Churn <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Before It Happens.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
              Enterprise customer retention intelligence powered by **XGBoost AutoML**, transparent **SHAP explainability**, and automated prescriptive playbooks.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-extrabold font-display text-sm shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all flex items-center gap-3 group"
              >
                <span>Launch Intelligence Platform</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => navigate('/predict')}
                className="px-7 py-4 rounded-2xl glass-panel text-white font-bold font-display text-sm hover:bg-white/10 transition-all flex items-center gap-2 border border-white/15"
              >
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>Predictor Studio Demo</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-white/10 flex items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero Latency SHAP</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>SOC2 Compliant Setup</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>AutoML Benchmark</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Live Interactive Dashboard Mockup Preview */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="lg:col-span-6 relative"
          >
            {/* Glowing Backdrop Border Frame */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 blur-xl opacity-40 animate-pulse-slow"></div>

            <div className="relative rounded-3xl glass-panel border border-white/15 p-6 shadow-2xl space-y-5 bg-[#0C101D]/90 backdrop-blur-2xl">
              {/* Header Widget Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span className="ml-2 text-xs font-mono text-slate-400">RetainAI Live Execution OS</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold font-display uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3 h-3 animate-pulse" />
                  Live Scoring
                </span>
              </div>

              {/* Stat Pill Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Account Evaluated</span>
                  <span className="text-xl font-extrabold text-white block font-display">Acme Corp ($1,240/mo)</span>
                  <span className="text-xs text-rose-400 font-bold flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    <span>88% Churn Risk</span>
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Primary Risk Factor</span>
                  <span className="text-sm font-bold text-white block font-display">Contract: Month-to-month</span>
                  <span className="text-xs text-rose-400 font-bold">+28.5% Risk Impact</span>
                </div>
              </div>

              {/* Live SHAP Waterfall Mini Widget */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold font-display">
                  <span className="text-slate-300">SHAP Explainability Attribution</span>
                  <span className="text-indigo-400">XGBoost Engine</span>
                </div>

                <div className="space-y-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                      <span>Contract: Month-to-month</span>
                      <span className="text-rose-400 font-bold">+28.5%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full w-[85%] rounded-full"></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                      <span>Tenure: 4 Months</span>
                      <span className="text-rose-400 font-bold">+22.0%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full w-[70%] rounded-full"></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                      <span>Tech Support: Premium Enabled</span>
                      <span className="text-emerald-400 font-bold">-18.2%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-[55%] rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Prescriptive Playbook Badge */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/15 to-transparent border border-indigo-500/30 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block font-display">Prescriptive Retention Action</span>
                  <span className="text-xs font-bold text-white font-display">12-Month Annual Lock-in Discount (+15% Credit)</span>
                </div>
                <button 
                  onClick={() => navigate('/login')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-[11px] font-display hover:bg-indigo-500 transition-colors"
                >
                  Execute
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Customer Logo Ticker */}
        <div className="mt-24 pt-12 border-t border-white/10 text-center space-y-6">
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Trusted by modern data & AI teams worldwide</p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-60">
            {customerLogos.map((logo, idx) => (
              <span key={idx} className="text-lg font-extrabold font-display text-slate-400 tracking-wider hover:text-white transition-colors cursor-pointer">
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-display text-white tracking-tight">
            Built for Modern Revenue & ML Teams
          </h2>
          <p className="text-base text-slate-400">
            End-to-end churn prediction architecture combining robust AutoML model training with real-time SHAP feature attribution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl glass-panel glass-card-hover space-y-4 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display text-white">AutoML Benchmarking</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automatically train and compare XGBoost, Random Forest, Gradient Boosting, and Logistic Regression algorithms to deploy the highest AUC model.
            </p>
          </div>

          <div className="p-8 rounded-3xl glass-panel glass-card-hover space-y-4 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display text-white">SHAP Transparent AI</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every prediction is accompanied by exact SHAP waterfall attributions revealing positive risk triggers and protective customer factors.
            </p>
          </div>

          <div className="p-8 rounded-3xl glass-panel glass-card-hover space-y-4 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 text-pink-400 flex items-center justify-center border border-pink-500/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display text-white">Prescriptive Retention</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Rule-based intelligence generates tailored retention playbooks with estimated retention boost percentages and revenue ROI projections.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <footer className="py-16 border-t border-white/10 text-center space-y-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="font-extrabold text-white font-display">RetainAI OS v2.4</span>
            <span>— Enterprise Churn & Retention Platform</span>
          </div>
          <p>© 2026 RetainAI Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
