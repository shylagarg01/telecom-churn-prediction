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
  ChevronRight,
  ShieldCheck,
  Crown,
  BarChart2,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const navigationItems = [
  { id: 'overview', label: 'Overview', icon: BarChart3, badge: null },
  { id: 'predict', label: 'Churn Prediction', icon: BrainCircuit, badge: 'AI' },
  { id: 'customers', label: 'Customer Explorer', icon: Users, badge: '7,021' },
  { id: 'models', label: 'Model Performance', icon: Gauge, badge: '83.6%' },
  { id: 'explainability', label: 'Explainability', icon: Compass, badge: null },
  { id: 'insights', label: 'Business Insights', icon: Lightbulb, badge: '5 Playbooks' },
  { id: 'history', label: 'Prediction History', icon: History, badge: null },
  { id: 'about', label: 'About Project', icon: Info, badge: null },
  { id: 'settings', label: 'Settings', icon: Settings, badge: null },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#090C13] border-r border-white/[0.08] transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-white/[0.08] gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent-cyan flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-wider text-white">CHURNIQ</span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary/20 text-primary-light border border-primary/30">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">Customer Intelligence</p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Navigation
          </div>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-primary/20 to-primary/5 text-white border border-primary/30 shadow-md shadow-primary/10'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-primary-light' : 'text-zinc-500 group-hover:text-white'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-primary text-white font-bold'
                          : 'bg-[#121620] text-zinc-400 border border-white/[0.08]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-primary-light" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Champion Model Mini Card */}
        <div className="p-3.5 m-3 rounded-2xl bg-[#0F131D] border border-white/[0.08] shadow-inner space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-status-success" /> Active Model
            </span>
            <span className="text-[10px] font-mono font-bold text-status-success bg-status-success/15 px-1.5 py-0.5 rounded border border-status-success/30">
              83.6% Recall
            </span>
          </div>
          <p className="text-[11px] font-mono text-primary-light truncate">
            LogReg (Scaled + SMOTE)
          </p>
        </div>

        {/* Footer info & Active User */}
        <div className="p-3.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-status-success shadow-[0_0_8px_#10B981]" />
            <span className="font-medium text-zinc-400">
              {user ? `${user.full_name.split(' ')[0]} (${user.role})` : 'Connected'}
            </span>
          </div>
          <span className="font-mono text-zinc-600">v1.0</span>
        </div>
      </aside>
    </>
  );
};
