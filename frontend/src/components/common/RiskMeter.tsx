import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ShieldCheck, ShieldAlert, Zap, Sparkles } from 'lucide-react';

interface RiskMeterProps {
  probability: number; // 0.0 to 1.0
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  confidence?: number;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ probability, riskLevel, confidence }) => {
  const percentage = Math.round(probability * 100);

  const getBadgeStyle = () => {
    switch (riskLevel) {
      case 'CRITICAL':
        return {
          bg: 'bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-glow-rose',
          barColor: '#F43F5E',
          gradientId: 'roseGlow',
          stopColor1: '#F43F5E',
          stopColor2: '#E11D48',
          icon: ShieldAlert,
          label: 'CRITICAL CHURN RISK'
        };
      case 'HIGH':
        return {
          bg: 'bg-amber-500/15 text-amber-400 border-amber-500/30 shadow-glow-indigo',
          barColor: '#F59E0B',
          gradientId: 'amberGlow',
          stopColor1: '#F59E0B',
          stopColor2: '#D97706',
          icon: AlertTriangle,
          label: 'HIGH CHURN RISK'
        };
      case 'MEDIUM':
        return {
          bg: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
          barColor: '#EAB308',
          gradientId: 'yellowGlow',
          stopColor1: '#EAB308',
          stopColor2: '#CA8A04',
          icon: Zap,
          label: 'MODERATE CHURN RISK'
        };
      default:
        return {
          bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-glow-emerald',
          barColor: '#10B981',
          gradientId: 'emeraldGlow',
          stopColor1: '#10B981',
          stopColor2: '#059669',
          icon: ShieldCheck,
          label: 'LOW CHURN RISK'
        };
    }
  };

  const config = getBadgeStyle();
  const Icon = config.icon;

  return (
    <div className="p-6 md:p-8 rounded-3xl glass-card border border-white/10 dark:border-slate-800/80 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden group">
      {/* Background Ambient Glow */}
      <div 
        className="absolute w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500 group-hover:scale-125"
        style={{ backgroundColor: config.barColor }}
      ></div>

      {/* Risk Badge */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`px-4 py-1.5 rounded-full border text-xs font-bold font-display tracking-wider flex items-center gap-2 mb-6 ${config.bg}`}
      >
        <Icon className="w-4 h-4 animate-pulse" />
        <span>{config.label}</span>
      </motion.div>

      {/* Radial Meter Visual */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <defs>
            <linearGradient id={config.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={config.stopColor1} />
              <stop offset="100%" stopColor={config.stopColor2} />
            </linearGradient>
          </defs>

          {/* Background Arc */}
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="currentColor"
            strokeWidth="7"
            className="text-slate-200 dark:text-slate-800/70"
            fill="transparent"
          />

          {/* Progress Animated Arc */}
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            stroke={`url(#${config.gradientId})`}
            strokeWidth="8"
            strokeDasharray="251.2"
            initial={{ strokeDashoffset: 251.2 }}
            animate={{ strokeDashoffset: 251.2 - (251.2 * percentage) / 100 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-5xl font-black font-display text-slate-900 dark:text-white tracking-tight drop-shadow-md">
            {percentage}%
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
            Churn Probability
          </span>
        </div>
      </div>

      {/* Confidence Footer */}
      <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/80 w-full flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Prediction Confidence:</span>
        </span>
        <span className="font-extrabold text-slate-900 dark:text-white font-display text-sm">
          {confidence ? `${Math.round(confidence * 100)}%` : '98.5%'}
        </span>
      </div>
    </div>
  );
};
