import React, { useState, useEffect } from 'react';
import {
  Menu,
  ChevronRight,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Shield,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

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
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const getPageTitle = (id: string) => {
    switch (id) {
      case 'overview':
        return 'Executive Dashboard';
      case 'predict':
        return 'Customer Churn Prediction';
      case 'customers':
        return 'Customer Directory';
      case 'models':
        return 'Model Benchmarks';
      case 'explainability':
        return 'Feature Explainability';
      case 'insights':
        return 'Retention Playbooks';
      case 'history':
        return 'Prediction Audit Log';
      case 'admin':
        return 'Administration Center';
      case 'about':
        return 'Architecture Overview';
      case 'settings':
        return 'Platform Settings';
      default:
        return 'Platform';
    }
  };

  return (
    <header className="h-16 bg-[#0D131F]/90 backdrop-blur-md border-b border-[#1E293B] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
      {/* Left: Mobile trigger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="p-2 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#162032] lg:hidden transition-colors"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-sm text-white tracking-tight">
            {getPageTitle(activeTab)}
          </span>
        </div>
      </div>

      {/* Right: Theme Toggle & User Profile */}
      <div className="flex items-center gap-3">
        {/* Working Theme Switcher Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
          title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-500" />
              <span className="hidden sm:inline">Dark Mode</span>
            </>
          )}
        </button>

        {/* User Profile Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#162032] border border-transparent hover:border-[#1E293B] transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-md bg-indigo-600 text-white font-bold text-xs flex items-center justify-center font-mono">
              {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-semibold text-white hidden sm:block">
              {user?.full_name?.split(' ')[0] || 'User'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {showProfileMenu && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-xl bg-[#111827] border border-[#1E293B] shadow-xl py-1.5 z-50 text-xs animate-in fade-in"
              onMouseLeave={() => setShowProfileMenu(false)}
            >
              <div className="px-3.5 py-2 border-b border-[#1E293B]">
                <span className="font-semibold text-white block truncate">{user?.full_name}</span>
                <span className="text-[11px] text-[#94A3B8] font-mono block truncate">{user?.email}</span>
                <span className="inline-block text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 mt-1">
                  {user?.role}
                </span>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-[#94A3B8] hover:text-white hover:bg-[#162032] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-purple-400" />
                  <span>Admin Center</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTab('settings');
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-3.5 py-2 text-[#94A3B8] hover:text-white hover:bg-[#162032] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="w-full text-left px-3.5 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2 border-t border-[#1E293B] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
