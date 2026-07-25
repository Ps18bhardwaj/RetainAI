import React from 'react';
import { ShapExplanation } from '../../types';
import { TrendingUp, TrendingDown, BrainCircuit, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface ShapWaterfallChartProps {
  explanation: ShapExplanation;
}

export const ShapWaterfallChart: React.FC<ShapWaterfallChartProps> = ({ explanation }) => {
  const { positive_factors, negative_factors, base_value } = explanation;

  return (
    <div className="p-6 md:p-8 rounded-3xl glass-card border border-white/10 dark:border-slate-800/80 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold font-display text-slate-900 dark:text-white text-lg">SHAP AI Explainability Attribution</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Transparent feature contributions pushing churn risk higher or lower</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold font-display">
          Base Model Prob: {Math.round(base_value * 100)}%
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risk Increasing Factors Column */}
        <div className="p-5 rounded-2xl bg-rose-500/5 border border-rose-500/15 space-y-4">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-display">
            <TrendingUp className="w-4 h-4" />
            <span>Risk-Increasing Factors (Positive SHAP)</span>
          </div>

          <div className="space-y-3">
            {positive_factors.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No significant risk drivers identified for this account.</p>
            ) : (
              positive_factors.map((item, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-3.5 rounded-xl bg-white/60 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900 dark:text-slate-100">{item.feature}</span>
                    <span className="font-extrabold text-rose-500 font-display">+{Math.round(item.impact * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <motion.div
                      className="bg-gradient-to-r from-rose-500 to-red-600 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(12, item.impact * 250))}%` }}
                      transition={{ duration: 0.8 }}
                    ></motion.div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.description}</p>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Risk Decreasing Factors Column */}
        <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/15 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-display">
            <TrendingDown className="w-4 h-4" />
            <span>Protective Factors (Negative SHAP)</span>
          </div>

          <div className="space-y-3">
            {negative_factors.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No protective factors identified for this account.</p>
            ) : (
              negative_factors.map((item, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-3.5 rounded-xl bg-white/60 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900 dark:text-slate-100">{item.feature}</span>
                    <span className="font-extrabold text-emerald-500 font-display">-{Math.round(Math.abs(item.impact) * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <motion.div
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(12, Math.abs(item.impact) * 250))}%` }}
                      transition={{ duration: 0.8 }}
                    ></motion.div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.description}</p>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
