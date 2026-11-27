import React from 'react';
import { BrainCircuit, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen w-full bg-[#0A0E17] text-white flex flex-col justify-between font-sans transition-colors">
      {/* Top Header Bar */}
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-wide text-white block">
              CHURN<span className="text-indigo-400">IQ</span>
            </span>
            <span className="text-[10px] text-[#94A3B8] block leading-none">
              Customer Intelligence
            </span>
          </div>
        </div>

        {/* Theme Switcher Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
          title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              <span>Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Main Content Card Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-md bg-[#111827] border border-[#1E293B] rounded-xl p-6 sm:p-8 shadow-lg">
          <div className="mb-6 text-center">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{title}</h1>
            <p className="text-xs text-[#94A3B8] mt-1">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-[#1E293B] text-center text-xs text-[#64748B]">
        <span>CHURNIQ Platform • Customer Retention & Churn Intelligence</span>
      </footer>
    </div>
  );
};
