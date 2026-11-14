import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  Shield,
  Crown,
  BarChart2,
  Eye,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, login, register, switchRole } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [role, setRole] = useState<string>('analyst');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegisterMode) {
        await register(email, password, fullName, role);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const demoRoles = [
    {
      role: 'admin' as const,
      label: 'Admin',
      name: 'Sarah Connor',
      icon: Crown,
      color: 'text-amber-400 border-amber-400/30 bg-amber-400/10 hover:bg-amber-400/20',
      badge: 'Full Access (Delete & Predict)',
    },
    {
      role: 'analyst' as const,
      label: 'Analyst',
      name: 'Alex Mercer',
      icon: BarChart2,
      color: 'text-primary-light border-primary/30 bg-primary/10 hover:bg-primary/20',
      badge: 'ML Prediction & Analysis',
    },
    {
      role: 'viewer' as const,
      label: 'Viewer',
      name: 'Jordan Lee',
      icon: Eye,
      color: 'text-accent-cyan border-accent-cyan/30 bg-accent-cyan/10 hover:bg-accent-cyan/20',
      badge: 'Read-Only Exploration',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0D111A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent-cyan flex items-center justify-center shadow-lg shadow-primary/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                {isRegisterMode ? 'Create CHURNIQ Account' : 'Authenticate Session'}
              </h3>
              <p className="text-xs text-zinc-400">Role-Based Access Control (RBAC)</p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 1-Click Demo Login Personas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary-light" /> Quick 1-Click Demo Personas
              </span>
              <span className="text-[10px] text-zinc-500">No password required</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {demoRoles.map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.role}
                    type="button"
                    onClick={() => switchRole(d.role)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all group ${d.color}`}
                  >
                    <Icon className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold leading-tight">{d.label}</span>
                    <span className="text-[9px] text-zinc-400 truncate max-w-[80px] mt-0.5">
                      {d.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-white/[0.08] w-full" />
            <span className="bg-[#0D111A] px-3 text-[10px] font-mono uppercase text-zinc-500 shrink-0">
              or enter credentials
            </span>
            <div className="border-t border-white/[0.08] w-full" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegisterMode && (
              <>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#080B11] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Assigned Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-[#080B11] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                  >
                    <option value="analyst">Analyst (Run predictions & explore)</option>
                    <option value="admin">Admin (Full permissions including delete)</option>
                    <option value="viewer">Viewer (Read-only observer)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#080B11] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#080B11] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-status-danger/10 border border-status-danger/30 text-status-danger text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-gradient-to-r from-primary to-accent-cyan hover:opacity-90 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-primary/25 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                'Authenticating...'
              ) : isRegisterMode ? (
                'Create Account & Sign In'
              ) : (
                <>
                  Sign In <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Register/Login */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setError(null);
              }}
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              {isRegisterMode
                ? 'Already have an account? Sign in'
                : "Don't have an account? Register new profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
