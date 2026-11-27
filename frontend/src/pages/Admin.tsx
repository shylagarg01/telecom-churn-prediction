import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Activity,
  Server,
  UserCheck,
  UserX,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Cpu,
  Database,
  KeyRound,
  Calendar,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AdminOverviewResponse, AdminUserItem, AdminPredictionsResponse, AdminSystemDiagnostics } from '../types';

export const Admin: React.FC = () => {
  const { user, isSuperAdmin, logout } = useAuth();
  const [activeSection, setActiveSection] = useState<'overview' | 'users' | 'predictions' | 'system' | 'profile'>('overview');

  // Overview Data
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState<boolean>(true);

  // Users Data
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [userPage, setUserPage] = useState<number>(1);
  const [userTotalPages, setUserTotalPages] = useState<number>(1);
  const [userTotalRecords, setUserTotalRecords] = useState<number>(0);
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('');
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [userActionMsg, setUserActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Predictions Monitoring Data
  const [predictions, setPredictions] = useState<any[]>([]);
  const [predPage, setPredPage] = useState<number>(1);
  const [predTotalPages, setPredTotalPages] = useState<number>(1);
  const [predTotalRecords, setPredTotalRecords] = useState<number>(0);
  const [predSearch, setPredSearch] = useState<string>('');
  const [predRiskFilter, setPredRiskFilter] = useState<string>('');
  const [loadingPreds, setLoadingPreds] = useState<boolean>(false);

  // System Diagnostics Data
  const [systemInfo, setSystemInfo] = useState<AdminSystemDiagnostics | null>(null);
  const [loadingSystem, setLoadingSystem] = useState<boolean>(false);

  // Admin Profile Password Change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch overview
  const fetchOverview = async () => {
    setLoadingOverview(true);
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingOverview(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await api.getAdminUsers({
        page: userPage,
        page_size: 10,
        search: userSearch.trim() || undefined,
        role: userRoleFilter || undefined,
      });
      setUsers(data.users);
      setUserTotalPages(data.total_pages);
      setUserTotalRecords(data.total_records);
    } catch (err: any) {
      setUserActionMsg({ type: 'error', text: err.message || 'Failed to load users' });
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch predictions
  const fetchPredictions = async () => {
    setLoadingPreds(true);
    try {
      const data = await api.getAdminPredictions({
        page: predPage,
        page_size: 10,
        search: predSearch.trim() || undefined,
        risk_level: predRiskFilter || undefined,
      });
      setPredictions(data.predictions);
      setPredTotalPages(data.total_pages);
      setPredTotalRecords(data.total_records);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingPreds(false);
    }
  };

  // Fetch system diagnostics
  const fetchSystem = async () => {
    setLoadingSystem(true);
    try {
      const data = await api.getAdminSystem();
      setSystemInfo(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingSystem(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    if (activeSection === 'users') fetchUsers();
    if (activeSection === 'predictions') fetchPredictions();
    if (activeSection === 'system') fetchSystem();
  }, [activeSection, userPage, userRoleFilter, predPage, predRiskFilter]);

  // Handle Role Change
  const handleRoleChange = async (userId: string, newRole: string) => {
    setUserActionMsg(null);
    try {
      await api.updateUserRole(userId, newRole);
      setUserActionMsg({ type: 'success', text: `Role updated to ${newRole}` });
      fetchUsers();
      fetchOverview();
    } catch (err: any) {
      setUserActionMsg({ type: 'error', text: err.message || 'Role modification failed' });
    }
  };

  // Handle User Status Change (Activate / Suspend)
  const handleStatusChange = async (userId: string, newStatus: boolean) => {
    setUserActionMsg(null);
    try {
      await api.updateUserStatus(userId, newStatus);
      setUserActionMsg({
        type: 'success',
        text: `User account has been ${newStatus ? 'activated' : 'suspended'}`,
      });
      fetchUsers();
      fetchOverview();
    } catch (err: any) {
      setUserActionMsg({ type: 'error', text: err.message || 'Status update failed' });
    }
  };

  // Handle Admin Profile Password Change
  const handleProfilePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (newPassword.length < 8) {
      setProfileMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setProfileMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    try {
      await api.changePassword(oldPassword, newPassword);
      setProfileMsg({ type: 'success', text: 'Password successfully updated.' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.message || 'Password update failed.' });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-[#F8FAFC]">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Platform Administration</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Manage user roles, platform accounts, prediction logs, and system health.
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-[#1E293B] text-xs font-semibold overflow-x-auto pb-px">
        <button
          onClick={() => setActiveSection('overview')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeSection === 'overview'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Activity className="w-4 h-4" /> A. Platform Overview
        </button>
        <button
          onClick={() => setActiveSection('users')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeSection === 'users'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" /> B. User Management
        </button>
        <button
          onClick={() => setActiveSection('predictions')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeSection === 'predictions'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" /> C. Prediction Monitoring
        </button>
        <button
          onClick={() => setActiveSection('system')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeSection === 'system'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Server className="w-4 h-4" /> D. System & Infrastructure
        </button>
        <button
          onClick={() => setActiveSection('profile')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
            activeSection === 'profile'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-[#94A3B8] hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" /> E. Admin Profile & Security
        </button>
      </div>

      {/* SECTION A: OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl">
              <span className="text-xs text-[#94A3B8] font-medium block">Total Registered Users</span>
              <div className="text-3xl font-extrabold font-mono text-white mt-1">
                {overview?.user_statistics.total_registered_users ?? '...'}
              </div>
              <div className="text-[11px] text-[#64748B] mt-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{overview?.user_statistics.active_users ?? 0} active</span>
                <span>•</span>
                <span className="text-rose-400">{overview?.user_statistics.suspended_users ?? 0} suspended</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl">
              <span className="text-xs text-[#94A3B8] font-medium block">Total Churn Predictions</span>
              <div className="text-3xl font-extrabold font-mono text-cyan-400 mt-1">
                {overview?.prediction_statistics.total_predictions ?? '...'}
              </div>
              <div className="text-[11px] text-[#64748B] mt-1">
                {overview?.prediction_statistics.recent_predictions_24h ?? 0} in last 24 hours
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl">
              <span className="text-xs text-[#94A3B8] font-medium block">Backend & Database Status</span>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-base font-bold text-white font-mono uppercase">
                  {overview?.system_health.api_status ?? 'HEALTHY'}
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] mt-1 font-mono">
                Engine: {overview?.system_health.database_dialect ?? 'PostgreSQL/SQLite'}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl">
              <span className="text-xs text-[#94A3B8] font-medium block">Champion ML Model</span>
              <div className="text-sm font-bold text-indigo-400 mt-1 truncate">
                Logistic Regression
              </div>
              <div className="text-[11px] text-[#64748B] mt-1 font-mono">
                Threshold: {overview?.system_health.calibrated_threshold ?? 0.39} (83.6% Recall)
              </div>
            </div>
          </div>

          {/* User Role Distribution & Risk Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Roles Breakdown */}
            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                User Distribution by Role
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">SUPER_ADMIN</span>
                  <span className="text-xl font-bold font-mono text-purple-400">
                    {overview?.user_statistics.roles_breakdown['SUPER_ADMIN'] ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">ADMIN</span>
                  <span className="text-xl font-bold font-mono text-indigo-400">
                    {overview?.user_statistics.roles_breakdown['ADMIN'] ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">ANALYST</span>
                  <span className="text-xl font-bold font-mono text-cyan-400">
                    {overview?.user_statistics.roles_breakdown['ANALYST'] ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">VIEWER</span>
                  <span className="text-xl font-bold font-mono text-[#94A3B8]">
                    {overview?.user_statistics.roles_breakdown['VIEWER'] ?? 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Distribution Breakdown */}
            <div className="p-5 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Predictions Risk Distribution
              </h3>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
                  <span className="text-[10px] text-rose-400 uppercase font-semibold block">High Risk</span>
                  <span className="text-xl font-bold font-mono text-rose-300 mt-1 block">
                    {overview?.prediction_statistics.risk_distributions['High'] ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <span className="text-[10px] text-amber-400 uppercase font-semibold block">Medium Risk</span>
                  <span className="text-xl font-bold font-mono text-amber-300 mt-1 block">
                    {overview?.prediction_statistics.risk_distributions['Medium'] ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                  <span className="text-[10px] text-emerald-400 uppercase font-semibold block">Low Risk</span>
                  <span className="text-xl font-bold font-mono text-emerald-300 mt-1 block">
                    {overview?.prediction_statistics.risk_distributions['Low'] ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION B: USER MANAGEMENT */}
      {activeSection === 'users' && (
        <div className="space-y-4">
          {userActionMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                userActionMsg.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}
            >
              {userActionMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              <span>{userActionMsg.text}</span>
            </div>
          )}

          {/* Filters Bar */}
          <div className="p-4 bg-[#111827] border border-[#1E293B] rounded-2xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setUserPage(1);
                    fetchUsers();
                  }
                }}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value);
                  setUserPage(1);
                }}
                className="bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">All Roles</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                <option value="ADMIN">ADMIN</option>
                <option value="ANALYST">ANALYST</option>
                <option value="VIEWER">VIEWER</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setUserPage(1);
                  fetchUsers();
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors"
              >
                Filter
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#1E293B] bg-[#0D131F] text-[#94A3B8] font-semibold">
                    <th className="py-3 px-4">User Details</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Registered On</th>
                    <th className="py-3 px-3">Last Login</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/70">
                  {loadingUsers ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={6} className="py-4 px-4">
                          <div className="h-4 bg-[#1E293B] rounded w-full" />
                        </td>
                      </tr>
                    ))
                  ) : users.length > 0 ? (
                    users.map((u) => {
                      const isSelf = u.id === user?.id;
                      return (
                        <tr key={u.id} className="hover:bg-[#162032] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-white">{u.full_name}</div>
                            <div className="text-[11px] text-[#94A3B8] font-mono">{u.email}</div>
                          </td>

                          <td className="py-3.5 px-3">
                            <select
                              value={u.role.toUpperCase()}
                              disabled={isSelf || (!isSuperAdmin && u.role.toUpperCase() === 'SUPER_ADMIN')}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="bg-[#0D131F] border border-[#1E293B] rounded-lg px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <option value="SUPER_ADMIN" disabled={!isSuperAdmin}>
                                SUPER_ADMIN
                              </option>
                              <option value="ADMIN" disabled={!isSuperAdmin}>
                                ADMIN
                              </option>
                              <option value="ANALYST">ANALYST</option>
                              <option value="VIEWER">VIEWER</option>
                            </select>
                          </td>

                          <td className="py-3.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                u.is_active
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              }`}
                            >
                              {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                            {u.must_change_password && (
                              <span className="block text-[9px] text-amber-400 mt-0.5">
                                Must change pw
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-3 font-mono text-[#94A3B8] text-[11px]">
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                          </td>

                          <td className="py-3.5 px-3 font-mono text-[#94A3B8] text-[11px]">
                            {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {isSelf ? (
                              <span className="text-[11px] text-[#64748B] italic">Active session</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(u.id, !u.is_active)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors border ${
                                  u.is_active
                                    ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/30'
                                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                }`}
                              >
                                {u.is_active ? 'Suspend' : 'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#94A3B8]">
                        No user accounts matched your search parameters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-[#1E293B] bg-[#0D131F] flex items-center justify-between text-xs text-[#94A3B8]">
              <div>
                Total Users: <strong className="text-white">{userTotalRecords}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={userPage <= 1}
                  onClick={() => setUserPage(userPage - 1)}
                  className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-white">
                  Page {userPage} of {userTotalPages || 1}
                </span>
                <button
                  disabled={userPage >= userTotalPages}
                  onClick={() => setUserPage(userPage + 1)}
                  className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION C: PREDICTION MONITORING */}
      {activeSection === 'predictions' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#111827] border border-[#1E293B] rounded-2xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search predictions by customer ID or prediction UUID..."
                value={predSearch}
                onChange={(e) => setPredSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setPredPage(1);
                    fetchPredictions();
                  }
                }}
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={predRiskFilter}
                onChange={(e) => {
                  setPredRiskFilter(e.target.value);
                  setPredPage(1);
                }}
                className="bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">All Risk Levels</option>
                <option value="High">High Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="Low">Low Risk</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setPredPage(1);
                  fetchPredictions();
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#1E293B] bg-[#0D131F] text-[#94A3B8] font-semibold">
                    <th className="py-3 px-4">Prediction ID</th>
                    <th className="py-3 px-3">Customer ID</th>
                    <th className="py-3 px-3">Churn Probability</th>
                    <th className="py-3 px-3">Risk Level</th>
                    <th className="py-3 px-3">Contract</th>
                    <th className="py-3 px-3">Monthly</th>
                    <th className="py-3 px-3">Evaluator</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/70">
                  {loadingPreds ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={8} className="py-4 px-4">
                          <div className="h-4 bg-[#1E293B] rounded w-full" />
                        </td>
                      </tr>
                    ))
                  ) : predictions.length > 0 ? (
                    predictions.map((p) => (
                      <tr key={p.id} className="hover:bg-[#162032] transition-colors">
                        <td className="py-3 px-4 font-mono text-[#94A3B8] text-[11px]">
                          {p.id.substring(0, 8)}...
                        </td>
                        <td className="py-3 px-3 font-mono font-semibold text-white">
                          {p.customer_id}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                          {p.churn_probability}%
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              p.risk_level === 'High'
                                ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                : p.risk_level === 'Medium'
                                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            }`}
                          >
                            {p.risk_level.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#94A3B8]">{p.contract}</td>
                        <td className="py-3 px-3 font-mono text-white">${p.monthly_charges.toFixed(2)}</td>
                        <td className="py-3 px-3 text-[#94A3B8]">{p.created_by}</td>
                        <td className="py-3 px-4 font-mono text-[#64748B] text-[11px]">
                          {p.created_at ? new Date(p.created_at).toLocaleString() : 'N/A'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[#94A3B8]">
                        No prediction audits recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-[#1E293B] bg-[#0D131F] flex items-center justify-between text-xs text-[#94A3B8]">
              <div>
                Total Logged Inferences: <strong className="text-white">{predTotalRecords}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={predPage <= 1}
                  onClick={() => setPredPage(predPage - 1)}
                  className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-white">
                  Page {predPage} of {predTotalPages || 1}
                </span>
                <button
                  disabled={predPage >= predTotalPages}
                  onClick={() => setPredPage(predPage + 1)}
                  className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1E293B] disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION D: SYSTEM & INFRASTRUCTURE */}
      {activeSection === 'system' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              Microservice & Runtime Architecture
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#64748B] block">Microservice</span>
                <span className="text-sm font-bold font-mono text-white mt-1 block">
                  {systemInfo?.microservice ?? 'CHURNIQ Engine'}
                </span>
                <span className="text-[11px] text-[#94A3B8] font-mono mt-0.5 block">
                  Version: {systemInfo?.version ?? '2.4.0-enterprise'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#64748B] block">Database Dialect</span>
                <span className="text-sm font-bold font-mono text-emerald-400 mt-1 block uppercase">
                  {systemInfo?.database.engine ?? 'PostgreSQL/SQLite'}
                </span>
                <span className="text-[11px] text-[#94A3B8] font-mono mt-0.5 block">
                  Driver: {systemInfo?.database.url_driver ?? 'postgresql'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#64748B] block">Environment & Security</span>
                <span className="text-sm font-bold font-mono text-purple-400 mt-1 block uppercase">
                  {systemInfo?.configuration.environment ?? 'PRODUCTION'}
                </span>
                <span className="text-[11px] text-[#94A3B8] font-mono mt-0.5 block">
                  Argon2id Active: {systemInfo?.configuration.has_argon2 ? 'YES' : 'NO'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Machine Learning Model Metadata
            </h3>
            <div className="space-y-3 text-xs text-[#94A3B8]">
              <div className="p-3.5 rounded-xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-between">
                <span>Production Champion</span>
                <strong className="text-white font-mono">{systemInfo?.model_runtime.champion_model}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-between">
                <span>Regularization & Solver</span>
                <strong className="text-white font-mono">{systemInfo?.model_runtime.regularization}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-between">
                <span>Preprocessing Pipeline</span>
                <strong className="text-white font-mono">{systemInfo?.model_runtime.scaling} (23 Input Dimensions)</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0D131F] border border-[#1E293B] flex items-center justify-between">
                <span>Decision Cutoff Threshold</span>
                <strong className="text-cyan-400 font-mono">{systemInfo?.model_runtime.calibrated_threshold} ({systemInfo?.model_runtime.test_recall} Recall)</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION E: ADMIN PROFILE & SECURITY */}
      {activeSection === 'profile' && (
        <div className="space-y-6 max-w-xl">
          <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Administrator Identity Details</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#64748B] block">Email Address</span>
                <span className="text-sm font-mono font-semibold text-white mt-0.5 block">{user?.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#64748B] block">Assigned Platform Role</span>
                <span className="text-sm font-mono font-bold text-purple-400 mt-0.5 block">{user?.role}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#111827] border border-[#1E293B] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Change Administrator Password</h3>

            {profileMsg && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  profileMsg.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                {profileMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleProfilePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Min 8 characters"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-indigo-600/20"
              >
                Update Master Password
              </button>
            </form>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> End Administrator Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
