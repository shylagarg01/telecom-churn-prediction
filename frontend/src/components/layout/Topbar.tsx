import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  CheckCircle2,
  Activity,
  Layers,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { api } from '../../services/api';

interface TopbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMobile: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenMobile,
}) => {
  const [isApiOnline, setIsApiOnline] = useState<boolean | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await api.getHealth();
        setIsApiOnline(res.status === 'healthy');
      } catch {
        setIsApiOnline(false);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatBreadcrumb = (id: string) => {
    switch (id) {
      case 'overview':
        return 'Overview Dashboard';
      case 'predict':
        return 'Churn Prediction Engine';
      case 'customers':
        return 'Customer Explorer';
      case 'models':
        return 'Model Performance Lab';
      case 'explainability':
        return 'Feature Explainability';
      case 'insights':
        return 'Business Intelligence';
      case 'history':
        return 'Prediction History';
      case 'about':
        return 'About Project';
      case 'settings':
        return 'System Settings';
      default:
        return 'Platform';
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveTab('customers');
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border px-4 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="p-2 rounded-lg text-foreground-muted hover:text-white hover:bg-card lg:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-foreground-subtle hidden sm:inline">CHURNIQ</span>
          <ChevronRight className="w-3.5 h-3.5 text-foreground-subtle hidden sm:inline" />
          <span className="font-semibold text-white tracking-wide">
            {formatBreadcrumb(activeTab)}
          </span>
        </div>
      </div>

      {/* Center: Search input */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden md:flex items-center relative w-72 lg:w-96"
      >
        <Search className="w-4 h-4 text-foreground-subtle absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by customer ID or attribute..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-card border border-border rounded-lg pl-10 pr-4 py-1.5 text-xs text-white placeholder-foreground-subtle focus:outline-none focus:border-primary/50 transition-colors"
        />
      </form>

      {/* Right: Actions, Health, Profile */}
      <div className="flex items-center gap-3">
        {/* API Status Badge */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-card border border-border"
          title={isApiOnline ? 'FastAPI Backend Online' : 'Connecting to Backend...'}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isApiOnline === true
                ? 'bg-status-success shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                : isApiOnline === false
                ? 'bg-status-danger'
                : 'bg-status-warning animate-pulse'
            }`}
          />
          <span className="text-[11px] font-medium text-foreground-muted hidden sm:inline">
            {isApiOnline === true ? 'API LIVE' : isApiOnline === false ? 'API OFFLINE' : 'CHECKING'}
          </span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-foreground-muted hover:text-white hover:bg-card border border-transparent hover:border-border transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-border/80">
                <span className="text-xs font-semibold text-white">Notifications</span>
                <span className="text-[10px] text-primary-light">Mark all read</span>
              </div>
              <div className="py-2 space-y-2.5">
                <div className="text-xs p-2 rounded-lg bg-background/60 border border-border/40">
                  <div className="flex items-center gap-1.5 text-status-success font-medium text-[11px] mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Model Pipeline Active
                  </div>
                  <p className="text-foreground-muted text-[11px]">
                    Logistic Regression (Scaled + SMOTE) running with 83.6% recall champion score.
                  </p>
                </div>
                <div className="text-xs p-2 rounded-lg bg-background/60 border border-border/40">
                  <div className="flex items-center gap-1.5 text-accent-cyan font-medium text-[11px] mb-0.5">
                    <Layers className="w-3.5 h-3.5" /> IBM Telco Dataset
                  </div>
                  <p className="text-foreground-muted text-[11px]">
                    7,021 verified customer records indexed into Customer Explorer.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-border/80">
          <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center font-bold text-xs text-primary-light shadow-sm">
            SG
          </div>
          <div className="hidden xl:block text-left">
            <div className="text-xs font-semibold text-white leading-tight">Shyla Garg</div>
            <div className="text-[10px] text-foreground-subtle leading-tight">ML Engineer</div>
          </div>
        </div>
      </div>
    </header>
  );
};
