import React from 'react';
import { RetentionPlan } from '../../types';
import { Lightbulb, CheckCircle2, ArrowRight, ShieldCheck, DollarSign, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface RetentionActionCardProps {
  retentionPlan: RetentionPlan;
}

export const RetentionActionCard: React.FC<RetentionActionCardProps> = ({ retentionPlan }) => {
  const { primary_recommendation, expected_impact, priority, all_recommendations } = retentionPlan;

  return (
    <div className="p-6 md:p-8 rounded-3xl glass-card border border-white/10 dark:border-slate-800/80 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 shadow-glow-amber">
            <Lightbulb className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold font-display text-slate-900 dark:text-white text-lg">AI Prescriptive Retention Playbook</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Automated retention tactics generated from customer risk factors</p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-extrabold font-display tracking-wider">
          {priority}
        </span>
      </div>

      {/* Primary Action Hero Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600/15 via-purple-600/10 to-transparent border border-indigo-500/30 shadow-lg space-y-2 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold font-display uppercase tracking-widest text-indigo-400">Top Recommended Action</span>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 font-display bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            {expected_impact}
          </span>
        </div>
        <h4 className="text-lg font-bold font-display text-slate-900 dark:text-white">{primary_recommendation}</h4>
      </motion.div>

      {/* Additional Playbook Tactics List */}
      <div className="space-y-3">
        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-display">Targeted Retention Tactics</h5>
        <div className="space-y-3">
          {all_recommendations.map((item, idx) => (
            <motion.div 
              key={idx} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 flex items-start justify-between gap-4 hover:border-indigo-500/40 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs font-display text-slate-900 dark:text-white">{item.action}</span>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold border border-indigo-500/20">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.details}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-extrabold text-emerald-400 font-display block">{item.estimated_retention_boost} Boost</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">{item.priority}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
