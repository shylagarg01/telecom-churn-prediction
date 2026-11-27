import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Server,
  Database,
  Sliders,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Shield,
  User,
  Lock,
  Cpu,
  KeyRound,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const isAdminOrAnalyst = user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'analyst';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'model' | 'system'>('profile');

  // Health State
  const [health, setHealth] = useState<any>(null);
  const [testingHealth, setTestingHealth] = useState<boolean>(false);

  // Threshold State
  const [threshold, setThreshold] = useState<number>(0.39);
  const [savingThreshold, setSavingThreshold] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Profile Form State
  const [fullName, setFullName] = useState<string>(user?.full_name || '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Change State
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [savingPassword, setSavingPassword] = useState<boolean>(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
    }
  }, [user]);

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

  const loadThreshold = async () => {
    try {
      const res = await api.getThreshold();
      if (res?.threshold) {
        setThreshold(res.threshold);
      }
    } catch {
      // Retain calibrated 0.39 fallback
    }
  };

  useEffect(() => {
    testConnection();
    loadThreshold();
  }, []);

  const handleSaveThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminOrAnalyst) {
      setSaveError('Threshold modification requires Administrator or Analyst role privileges.');
      return;
    }
    setSavingThreshold(true);
    setSaveError(null);
    try {
      await api.updateThreshold(threshold);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to update backend threshold');
    } finally {
      setSavingThreshold(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileError(null);
    setProfileSuccess(null);
    try {
      await api.updateProfile(fullName);
      setProfileSuccess('Profile details successfully updated.');
      setTimeout(() => setProfileSuccess(null), 4000);
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      setPasswordSuccess('Password successfully changed.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 4000);
    } catch (err: any) {
      setPasswordError(err.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Platform Settings</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Manage your profile, password, model decision threshold, and system connection.
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-[#1E293B] text-sm font-medium">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <User className="w-4 h-4" /> User Profile
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'security'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" /> Account Security
        </button>
        <button
          onClick={() => setActiveTab('model')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'model'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Sliders className="w-4 h-4" /> ML Decision Boundary
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'system'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Server className="w-4 h-4" /> System Health
        </button>
      </div>

      {/* Tab 1: User Profile */}
      {activeTab === 'profile' && (
        <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-6 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
            <div>
              <h3 className="text-base font-bold text-white">Personal Information</h3>
              <p className="text-xs text-[#94A3B8]">Update your account identity and notification details</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#94A3B8] font-medium">Role:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  user?.role === 'super_admin'
                    ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                    : user?.role === 'admin'
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : user?.role === 'analyst'
                    ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {user?.role || 'ANALYST'}
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full bg-[#0D131F]/50 border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Email address cannot be changed directly. Contact an administrator.</span>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
              {profileSuccess && (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {profileSuccess}
                </span>
              )}
              {profileError && (
                <span className="text-xs text-rose-400 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {profileError}
                </span>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Account Security */}
      {activeTab === 'security' && (
        <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-6 shadow-lg space-y-6">
          <div className="pb-4 border-b border-[#1E293B]">
            <h3 className="text-base font-bold text-white">Change Account Password</h3>
            <p className="text-xs text-[#94A3B8]">
              Ensure your account is protected with a secure password hashed via Argon2id with unique cryptographic salt.
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder="Enter current password"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder="Minimum 8 characters"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder="Re-enter new password"
                required
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={savingPassword}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
              >
                {savingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
              {passwordSuccess && (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {passwordSuccess}
                </span>
              )}
              {passwordError && (
                <span className="text-xs text-rose-400 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {passwordError}
                </span>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Tab 3: ML Decision Boundary */}
      {activeTab === 'model' && (
        <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-6 shadow-lg space-y-6">
          <div className="pb-4 border-b border-[#1E293B]">
            <h3 className="text-base font-bold text-white">ML Decision Threshold Optimization</h3>
            <p className="text-xs text-[#94A3B8]">
              Configure the active probability boundary used to categorize accounts into Churn Hazard vs Safe.
            </p>
          </div>

          <form onSubmit={handleSaveThreshold} className="space-y-4 max-w-xl">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Active Decision Cutoff: <span className="font-mono text-indigo-400 font-bold text-sm">{threshold}</span>
                </label>
                <span className="text-xs font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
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
                disabled={!isAdminOrAnalyst}
                className="w-full accent-indigo-500 h-2 bg-[#0D131F] rounded-lg cursor-pointer disabled:cursor-not-allowed"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>0.25 (Aggressive Recall)</span>
                <span>0.39 (Calibrated Optimal)</span>
                <span>0.50 (Standard Balanced)</span>
                <span>0.75 (High Precision)</span>
              </div>
            </div>

            <div className="text-xs text-[#94A3B8] leading-relaxed bg-[#0D131F] p-4 rounded-lg border border-[#1E293B]">
              <strong className="text-white block mb-1">Impact of Threshold Calibration:</strong>
              A cutoff of <span className="font-mono font-semibold text-indigo-400">0.39</span> prioritizes Sensitivity/Recall,
              ensuring that subtle customer friction points trigger early retention alerts before churn occurs.
              Changes made here are persisted directly to the backend database and apply across the prediction engine.
            </div>

            {!isAdminOrAnalyst && (
              <p className="text-xs text-amber-400 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                ⚠️ View-only access: Modifying the decision boundary threshold requires Administrator or Analyst role privileges.
              </p>
            )}

            {isAdminOrAnalyst && (
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingThreshold}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  {savingThreshold && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {savingThreshold ? 'Saving Boundary...' : 'Save Decision Cutoff'}
                </button>
                {savedSuccess && (
                  <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Threshold preference persisted to backend!
                  </span>
                )}
                {saveError && (
                  <span className="text-xs text-rose-400 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {saveError}
                  </span>
                )}
              </div>
            )}
          </form>

          {/* Model Specification Card */}
          <div className="pt-4 border-t border-[#1E293B]">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Production Champion Specifications
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#94A3B8] text-[11px] block">Model Artifact</span>
                <span className="font-mono font-semibold text-white mt-0.5 block">churn_model.joblib</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#94A3B8] text-[11px] block">Preprocessing</span>
                <span className="font-semibold text-white mt-0.5 block">StandardScaler + SMOTE</span>
              </div>
              <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#94A3B8] text-[11px] block">Feature Dimensions</span>
                <span className="font-mono font-semibold text-white mt-0.5 block">23 Encoded Features</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: System Health */}
      {activeTab === 'system' && (
        <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-6 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
            <div>
              <h3 className="text-base font-bold text-white">Backend Microservice Health</h3>
              <p className="text-xs text-[#94A3B8]">FastAPI runtime, cloud database connectivity, and environment status</p>
            </div>

            <button
              onClick={testConnection}
              disabled={testingHealth}
              className="px-3.5 py-1.5 rounded-lg bg-[#0D131F] hover:bg-[#1E293B] border border-[#1E293B] text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingHealth ? 'animate-spin' : ''}`} />
              Ping API
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="text-[#94A3B8] text-[11px] block">API Microservice Status</span>
              <div className="flex items-center gap-2 font-bold font-mono mt-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    health?.status === 'healthy' ? 'bg-emerald-400' : 'bg-rose-400'
                  }`}
                />
                <span className={health?.status === 'healthy' ? 'text-emerald-400' : 'text-rose-400'}>
                  {health?.status ? health.status.toUpperCase() : 'CHECKING...'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="text-[#94A3B8] text-[11px] block">Database Engine</span>
              <div className="flex items-center gap-1.5 font-bold text-white mt-1">
                <Database className="w-4 h-4 text-indigo-400" />
                <span>PostgreSQL / SQLite</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
              <span className="text-[#94A3B8] text-[11px] block">Runtime Environment</span>
              <span className="font-mono font-bold text-white mt-1 block">
                {health?.environment ? health.environment.toUpperCase() : 'PRODUCTION / LOCAL'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
