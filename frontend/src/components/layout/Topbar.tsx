import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  CheckCircle2,
  ChevronRight,
  Shield,
  Crown,
  BarChart2,
  Eye,
  LogOut,
  ChevronDown,
  Sparkles,
  Layers,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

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
  const { user, switchRole, logout, setIsAuthModalOpen } = useAuth();
  const [isApiOnline, setIsApiOnline] = useState<boolean | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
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

  const getRoleBadge = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return {
          label: 'ADMIN',
          icon: Crown,
          style: 'bg-amber-400/15 text-amber-400 border-amber-400/30',
        };
      case 'analyst':
        return {
          label: 'ANALYST',
          icon: BarChart2,
          style: 'bg-primary/20 text-primary-light border-primary/40',
        };
      default:
        return {
          label: 'VIEWER',
          icon: Eye,
          style: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
        };
    }
  };

  const roleInfo = getRoleBadge(user?.role || 'viewer');
  const RoleIcon = roleInfo.icon;

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#07090E]/90 backdrop-blur-xl border-b border-white/[0.08] px-4 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] lg:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500 font-medium hidden sm:inline">CHURNIQ</span>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600 hidden sm:inline" />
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
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by customer ID (e.g. 7590-VHVEG)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#0D111A] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-primary/60 transition-colors font-mono"
        />
      </form>

      {/* Right: Actions, Health, Profile */}
      <div className="flex items-center gap-3">
        {/* API Status Badge */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono bg-[#0D111A] border border-white/10 shadow-sm"
          title={isApiOnline ? 'FastAPI Backend Online' : 'Connecting to Backend...'}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isApiOnline === true
                ? 'bg-status-success shadow-[0_0_8px_rgba(16,185,129,0.9)] animate-pulse'
                : isApiOnline === false
                ? 'bg-status-danger'
                : 'bg-status-warning animate-pulse'
            }`}
          />
          <span className="text-[11px] font-medium text-zinc-300 hidden sm:inline">
            {isApiOnline === true ? 'API ONLINE' : isApiOnline === false ? 'OFFLINE' : 'CONNECTING'}
          </span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent hover:border-white/10 transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_#8B5CF6]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0E131E] border border-white/10 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <span className="text-xs font-bold text-white">System Feed</span>
                <span className="text-[10px] text-primary-light">All active</span>
              </div>
              <div className="py-2.5 space-y-2">
                <div className="text-xs p-2.5 rounded-xl bg-[#080B11] border border-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-status-success font-medium text-[11px] mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Logistic Regression (Scaled + SMOTE)
                  </div>
                  <p className="text-zinc-400 text-[11px]">
                    Recall Champion (83.6%) loaded in inference memory.
                  </p>
                </div>
                <div className="text-xs p-2.5 rounded-xl bg-[#080B11] border border-white/[0.06]">
                  <div className="flex items-center gap-1.5 text-accent-cyan font-medium text-[11px] mb-0.5">
                    <Layers className="w-3.5 h-3.5" /> 7,021 Verified Accounts
                  </div>
                  <p className="text-zinc-400 text-[11px]">
                    IBM Telco dataset synchronized with Customer Explorer.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile / RBAC Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 pl-3 py-1 pr-2 rounded-xl bg-[#0D111A] hover:bg-[#131926] border border-white/10 transition-all text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-accent-cyan flex items-center justify-center font-bold text-xs text-white shadow-sm">
              {user ? user.full_name.substring(0, 2).toUpperCase() : 'SG'}
            </div>

            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-white leading-tight">
                {user?.full_name || 'Sarah Connor'}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className={`text-[9px] font-bold font-mono px-1.5 py-0.2 rounded border flex items-center gap-1 ${roleInfo.style}`}
                >
                  <RoleIcon className="w-2.5 h-2.5" /> {roleInfo.label}
                </span>
              </div>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0E131E] border border-white/10 rounded-2xl shadow-2xl p-3 z-50 space-y-2 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2 py-1.5 border-b border-white/[0.08]">
                <div className="text-xs font-bold text-white">{user?.full_name}</div>
                <div className="text-[11px] text-zinc-400 font-mono truncate">{user?.email}</div>
                <span className={`inline-flex items-center gap-1 mt-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${roleInfo.style}`}>
                  <RoleIcon className="w-2.5 h-2.5" /> {roleInfo.label} PRIVILEGES
                </span>
              </div>

              {/* 1-Click Role Switcher */}
              <div className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 px-2 block">
                  Switch Role Instantly
                </span>
                <button
                  onClick={() => {
                    switchRole('admin');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Crown className="w-3.5 h-3.5 text-amber-400" /> Sarah (Admin)
                  </span>
                  {user?.role === 'admin' && <span className="text-[10px] text-amber-400 font-bold">Active</span>}
                </button>
                <button
                  onClick={() => {
                    switchRole('analyst');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <BarChart2 className="w-3.5 h-3.5 text-primary-light" /> Alex (Analyst)
                  </span>
                  {user?.role === 'analyst' && <span className="text-[10px] text-primary-light font-bold">Active</span>}
                </button>
                <button
                  onClick={() => {
                    switchRole('viewer');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-accent-cyan" /> Jordan (Viewer)
                  </span>
                  {user?.role === 'viewer' && <span className="text-[10px] text-accent-cyan font-bold">Active</span>}
                </button>
              </div>

              <div className="pt-1.5 border-t border-white/[0.08] space-y-1">
                <button
                  onClick={() => {
                    setIsAuthModalOpen(true);
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-primary-light hover:bg-primary/10 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Sign in with other account
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-status-danger hover:bg-status-danger/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
