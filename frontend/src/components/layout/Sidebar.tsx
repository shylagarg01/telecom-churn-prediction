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
} from 'lucide-react';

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
  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-sidebar border-r border-border transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-border/80 gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent-cyan flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-wider text-white">CHURNIQ</span>
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-primary/20 text-primary-light border border-primary/30">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-foreground-muted truncate max-w-[140px]">Customer Intelligence</p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-foreground-subtle">
            Analytics & Operations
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
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-primary/15 text-white border border-primary/30 shadow-sm shadow-primary/10'
                    : 'text-foreground-muted hover:text-white hover:bg-card-hover/80 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-primary-light' : 'text-foreground-subtle group-hover:text-white'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-primary text-white font-semibold'
                          : 'bg-card text-foreground-muted border border-border'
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

        {/* Selected Champion Model Card */}
        <div className="p-3 m-3 rounded-xl bg-card border border-border/80">
          <div className="flex items-center gap-2 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-status-success" />
            <span className="text-xs font-semibold text-white">Active ML Model</span>
          </div>
          <p className="text-[11px] font-mono text-primary-light truncate">
            Logistic Regression + SMOTE
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-muted pt-2 border-t border-border/50">
            <span>Recall Rate:</span>
            <span className="font-semibold text-status-success">83.60%</span>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-border/80 text-[11px] text-foreground-subtle flex items-center justify-between">
          <span>IBM Telco • v1.0</span>
          <span className="inline-block w-2 h-2 rounded-full bg-status-success animate-pulse" title="System Operational" />
        </div>
      </aside>
    </>
  );
};
