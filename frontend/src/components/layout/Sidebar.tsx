import React from 'react';
import {
  BarChart3,
  BrainCircuit,
  Users,
  Gauge,
  Compass,
  Lightbulb,
  History,
  Info,
  Settings,
  ShieldAlert,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const navigationItems = [
  { id: 'overview', label: 'Dashboard', icon: BarChart3 },
  { id: 'predict', label: 'Predict Churn', icon: BrainCircuit },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'models', label: 'Model Benchmarks', icon: Gauge },
  { id: 'explainability', label: 'Feature Importance', icon: Compass },
  { id: 'insights', label: 'Retention Playbooks', icon: Lightbulb },
  { id: 'history', label: 'Prediction History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'about', label: 'Architecture', icon: Info },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Clean Enterprise Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0D131F] border-r border-[#1E293B] transition-transform duration-200 ease-in-out flex flex-col ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-[#1E293B] gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-wide text-white block">
              CHURN<span className="text-indigo-400">IQ</span>
            </span>
            <span className="text-[11px] text-[#94A3B8] block leading-none">
              Customer Intelligence
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {/* Admin Zone (Only for Admins) */}
          {isAdmin && (
            <div className="mb-3 pb-3 border-b border-[#1E293B]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admin');
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${activeTab === 'admin'
                    ? 'bg-purple-600 text-white'
                    : 'text-[#94A3B8] hover:bg-[#162032] hover:text-white'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-purple-400" />
                  <span>Admin Center</span>
                </div>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                  {user?.role === 'SUPER_ADMIN' ? 'SUPER' : 'ADMIN'}
                </span>
              </button>
            </div>
          )}

          <div className="px-3 mb-1.5 text-[11px] font-medium text-[#64748B]">
            Platform
          </div>

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${isActive
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-[#94A3B8] hover:bg-[#162032] hover:text-white'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom Bar: Theme Switcher & User Profile */}
        <div className="p-3 border-t border-[#1E293B] space-y-2">
          {/* Direct Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] text-xs text-[#94A3B8] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2 font-medium">
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
              <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#162032] text-[#64748B]">
              {isDark ? 'DARK' : 'LIGHT'}
            </span>
          </button>

          {/* User Profile */}
          <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B] flex items-center justify-between">
            <div className="min-w-0 flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0 font-mono">
                {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-white block truncate leading-tight">
                  {user?.full_name || 'User'}
                </span>
                <span className="text-[10px] text-[#94A3B8] font-mono block truncate">
                  {user?.role}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="p-1.5 rounded-md text-[#64748B] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
