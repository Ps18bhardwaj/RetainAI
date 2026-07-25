import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, LayoutDashboard, Users, Cpu, BrainCircuit, 
  BarChart3, FileText, Settings, Sun, Moon, LogOut, Command, ArrowRight, Sparkles 
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or state toggle
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const items = [
    { label: 'Go to Executive Dashboard', path: '/dashboard', icon: LayoutDashboard, category: 'Navigation' },
    { label: 'Go to Customer Risk Management', path: '/customers', icon: Users, category: 'Navigation' },
    { label: 'Go to Real-Time Predictor Studio', path: '/predict', icon: Cpu, category: 'Navigation' },
    { label: 'Go to AutoML Pipeline & Training', path: '/training', icon: BrainCircuit, category: 'Navigation' },
    { label: 'Go to Prescriptive Analytics', path: '/analytics', icon: BarChart3, category: 'Navigation' },
    { label: 'Go to Executive Reports Center', path: '/reports', icon: FileText, category: 'Navigation' },
    { label: 'Go to System & Risk Settings', path: '/settings', icon: Settings, category: 'Navigation' },
    { 
      label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`, 
      action: () => { toggleTheme(); onClose(); }, 
      icon: theme === 'dark' ? Sun : Moon, 
      category: 'System Action' 
    },
    { 
      label: 'Sign Out Account', 
      action: () => { logout(); onClose(); }, 
      icon: LogOut, 
      category: 'System Action' 
    },
  ];

  const filtered = items.filter(item => item.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xl flex items-start justify-center pt-20 px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl bg-[#0C101D] border border-white/10 rounded-3xl shadow-2xl overflow-hidden text-slate-100 divide-y divide-slate-800/80"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Header */}
          <div className="p-4 flex items-center gap-3">
            <Search className="w-5 h-5 text-indigo-400 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Type a command or search destination..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-white placeholder-slate-500 focus:outline-none"
            />
            <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400 shrink-0">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No matching commands or pages found.
              </div>
            ) : (
              filtered.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (item.path) {
                        navigate(item.path);
                        onClose();
                      } else if (item.action) {
                        item.action();
                      }
                    }}
                    className="w-full p-3 rounded-2xl flex items-center justify-between text-xs font-semibold hover:bg-indigo-600/15 hover:border hover:border-indigo-500/20 text-slate-300 hover:text-white transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-slate-800/80 text-slate-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 group-hover:text-indigo-400 font-mono">
                      <span>{item.category}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Shortcuts */}
          <div className="p-3 bg-slate-900/60 flex items-center justify-between text-[11px] text-slate-500 px-4 font-mono">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>RetainAI Command Palette</span>
            </span>
            <span>Use ↑ ↓ to navigate</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
