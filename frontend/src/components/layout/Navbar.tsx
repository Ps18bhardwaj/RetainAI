import React, { useEffect, useState } from 'react';
import { Search, Bell, Sun, Moon, Cpu, Command, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../api/client';
import { CommandPalette } from '../common/CommandPalette';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeModelName, setActiveModelName] = useState<string>('XGBoost v2.4');
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const fetchActiveModel = async () => {
      try {
        const perf = await api.getModelPerformance();
        if (perf && perf.best_model_name) {
          setActiveModelName(perf.best_model_name);
        }
      } catch (err) {
        console.error("Failed to fetch active model name for navbar", err);
      }
    };
    fetchActiveModel();
  }, []);

  return (
    <>
      <header className="h-16 bg-white/70 dark:bg-[#070A12]/75 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-30 transition-all">
        {/* Command Palette Trigger Button */}
        <button
          onClick={() => setIsCommandOpen(true)}
          className="flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all w-64 text-xs font-medium"
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">Search or type commands...</span>
          <kbd className="ml-auto px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </kbd>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Glowing Live AI Engine Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold font-display shadow-glow-emerald">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Active Model: {activeModelName}</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            title="Toggle Light / Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Notifications */}
          <button className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors relative">
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-[#070A12]"></span>
          </button>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

          {/* Role Badge */}
          <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 text-indigo-400 border border-indigo-500/30 text-xs font-bold font-display">
            {user?.role} Mode
          </span>
        </div>
      </header>

      {/* Global Command Palette Modal */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
};
