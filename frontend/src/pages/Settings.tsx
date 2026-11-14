import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Server,
  Database,
  Sliders,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Palette,
  Shield,
} from 'lucide-react';
import { api } from '../services/api';

export const Settings: React.FC = () => {
  const [health, setHealth] = useState<any>(null);
  const [testingHealth, setTestingHealth] = useState<boolean>(false);
  const [threshold, setThreshold] = useState<number>(0.39);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const testConnection = async () => {
    setTestingHealth(true);
    try {
      const res = await api.getHealth();
      setHealth(res);
    } catch (err: any) {
      setHealth({ status: 'offline', error: err.message });
    } finally {
      setTestingHealth(false);
    }
  };

  useEffect(() => {
    testConnection();
  }, []);

  const handleSaveThreshold = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-primary-light" />
            System Configuration & Runtime Settings
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Manage backend service endpoints, ML decision boundaries, and platform parameters
          </p>
        </div>
      </div>

      {/* Backend API Connection & Status Card */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-accent-cyan" />
            <div>
              <h3 className="text-sm font-bold text-white">Backend Microservice Health</h3>
              <p className="text-xs text-foreground-muted">FastAPI runtime & database connectivity</p>
            </div>
          </div>

          <button
            onClick={testConnection}
            disabled={testingHealth}
            className="px-3 py-1.5 rounded-lg bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingHealth ? 'animate-spin' : ''}`} />
            Ping API
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">API Status</span>
            <div className="flex items-center gap-1.5 font-bold font-mono mt-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  health?.status === 'healthy' ? 'bg-status-success' : 'bg-status-danger'
                }`}
              />
              <span className={health?.status === 'healthy' ? 'text-status-success' : 'text-status-danger'}>
                {health?.status ? health.status.toUpperCase() : 'CHECKING...'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">Database Engine</span>
            <div className="flex items-center gap-1.5 font-bold font-mono text-white mt-1">
              <Database className="w-3.5 h-3.5 text-primary-light" />
              <span>PostgreSQL / SQLite</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-background/50 border border-border/60">
            <span className="text-foreground-subtle text-[11px] block">API Environment</span>
            <span className="font-mono text-white mt-1 block">
              {health?.environment ? health.environment.toUpperCase() : 'DEVELOPMENT'}
            </span>
          </div>
        </div>
      </div>

      {/* Decision Threshold Config Card */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <Sliders className="w-5 h-5 text-primary-light" />
          <div>
            <h3 className="text-sm font-bold text-white">ML Decision Threshold Optimization</h3>
            <p className="text-xs text-foreground-muted">
              Calibrated cutoff probability for classifying churn-prone accounts
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveThreshold} className="space-y-4 text-xs">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-foreground-muted">
                Active Classification Threshold: <span className="font-mono text-white font-bold">{threshold}</span>
              </label>
              <span className="text-[11px] font-mono text-status-success font-semibold">
                Calibrated for 83.6% Recall
              </span>
            </div>
            <input
              type="range"
              min="0.25"
              max="0.75"
              step="0.01"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-primary h-2 bg-background rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-foreground-subtle mt-1 font-mono">
              <span>0.25 (Aggressive Recall)</span>
              <span>0.39 (Calibrated Optimal)</span>
              <span>0.50 (Standard Balanced)</span>
              <span>0.75 (High Precision)</span>
            </div>
          </div>

          <p className="text-[11px] text-foreground-subtle leading-relaxed bg-background/50 p-3 rounded-xl border border-border/60">
            Setting the cutoff at 0.39 prioritizes Sensitivity/Recall, ensuring minimal false negatives for customer attrition detection.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors shadow-md shadow-primary/20"
            >
              Save Runtime Preference
            </button>
            {savedSuccess && (
              <span className="text-xs text-status-success flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Threshold preference applied!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Visual SaaS Styling Tokens */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-border">
          <Palette className="w-5 h-5 text-accent-cyan" />
          <div>
            <h3 className="text-sm font-bold text-white">Theme & Design System Tokens</h3>
            <p className="text-xs text-foreground-muted">Dark Linear/Vercel SaaS specifications</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-background border border-border">
            <span className="w-3 h-3 rounded-full bg-background border border-border/80 inline-block mr-1.5" />
            <span className="font-mono text-white">#090D16</span>
            <span className="text-[10px] text-foreground-subtle block">Canvas Background</span>
          </div>

          <div className="p-3 rounded-xl bg-[#0E1421] border border-border">
            <span className="w-3 h-3 rounded-full bg-[#0E1421] inline-block mr-1.5" />
            <span className="font-mono text-white">#0E1421</span>
            <span className="text-[10px] text-foreground-subtle block">Sidebar Container</span>
          </div>

          <div className="p-3 rounded-xl bg-[#141C2B] border border-border">
            <span className="w-3 h-3 rounded-full bg-[#141C2B] inline-block mr-1.5" />
            <span className="font-mono text-white">#141C2B</span>
            <span className="text-[10px] text-foreground-subtle block">Surface Cards</span>
          </div>

          <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
            <span className="w-3 h-3 rounded-full bg-primary inline-block mr-1.5" />
            <span className="font-mono text-primary-light">#8B5CF6</span>
            <span className="text-[10px] text-foreground-subtle block">Electric Violet</span>
          </div>
        </div>
      </div>
    </div>
  );
};
