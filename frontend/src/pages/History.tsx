import React, { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PredictionHistoryItem, PredictionResult } from '../types';

export const History: React.FC = () => {
  const { user } = useAuth();
  const canDelete = user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'analyst';

  const [predictions, setPredictions] = useState<PredictionHistoryItem[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Detail Modal
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionResult | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  // Deletion confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPredictions({
        page,
        page_size: pageSize,
        risk: riskFilter,
        search: search.trim() || undefined,
      });
      setPredictions(res.predictions);
      setTotalRecords(res.total_records);
      setTotalPages(res.total_pages);
    } catch (err: any) {
      setError(err.message || 'Failed to load prediction history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, pageSize, riskFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const handleViewDetail = async (id: string) => {
    setDetailLoading(true);
    try {
      const detail = await api.getPredictionDetail(id);
      setSelectedPrediction(detail);
    } catch (err: any) {
      alert(`Could not load details: ${err.message}`);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await api.deletePrediction(id);
      setDeleteId(null);
      fetchHistory();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    window.open(api.exportPredictionsCsvUrl(), '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Prediction History</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Audit log of evaluated customer predictions and recommended retention playbooks ({totalRecords.toLocaleString()} records).
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-3.5 py-2 bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-slate-200 hover:text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-indigo-400" />
          Export History to CSV
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 bg-[#111827] border border-[#1E293B] rounded-xl shadow-lg">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by customer reference or prediction ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0D131F] border border-[#1E293B] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#0D131F] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="all">Risk Level: All</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>

            <button
              type="submit"
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-[#111827] border border-[#1E293B] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] bg-[#0D131F] text-[#94A3B8] font-semibold">
                <th className="py-3 px-4">Prediction ID</th>
                <th className="py-3 px-3">Customer ID</th>
                <th className="py-3 px-3">Predicted Outcome</th>
                <th className="py-3 px-3">Churn Probability</th>
                <th className="py-3 px-3">Risk Level</th>
                <th className="py-3 px-3">Contract</th>
                <th className="py-3 px-3">Monthly Charge</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]/60 text-slate-300">
              {loading ? (
                [...Array(pageSize)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-3.5 px-4">
                      <div className="h-4 bg-[#1E293B] rounded" />
                    </td>
                  </tr>
                ))
              ) : predictions.length > 0 ? (
                predictions.map((p) => (
                  <tr key={p.id} className="hover:bg-[#162032] transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500 truncate max-w-[120px]">
                      {p.id.substring(0, 8)}...
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-white">{p.customer_id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-200">
                      {p.predicted_churn === 1 ? (
                        <span className="text-rose-400">Likely to Churn</span>
                      ) : (
                        <span className="text-emerald-400">Retained</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-white">{p.churn_probability}%</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          p.risk_level === 'High'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : p.risk_level === 'Medium'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {p.risk_level.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-400">{p.contract}</td>
                    <td className="py-3 px-3 font-mono text-slate-200">${p.monthly_charges.toFixed(2)}</td>
                    <td className="py-3 px-3 text-[#94A3B8] font-mono text-[11px]">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleViewDetail(p.id)}
                        className="p-1.5 rounded-md bg-[#0D131F] hover:bg-[#1E293B] border border-[#1E293B] text-slate-300 hover:text-white transition-colors"
                        title="View Full Report"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-400" />
                      </button>
                      {canDelete ? (
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="p-1.5 rounded-md bg-[#0D131F] hover:bg-rose-500/20 border border-[#1E293B] hover:border-rose-500/30 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete Prediction (Admin/Analyst)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          disabled
                          className="p-1.5 rounded-md bg-[#0D131F] border border-[#1E293B] text-slate-600 cursor-not-allowed opacity-50"
                          title="Delete restricted to Admin/Analyst roles"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No predictions found matching your query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-[#1E293B] bg-[#0D131F] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <div>
            Total Logged Predictions:{' '}
            <span className="font-semibold text-white font-mono">{totalRecords}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-slate-300 px-2 font-medium">
              Page {page} of {totalPages || 1}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1E293B] rounded-xl p-5 shadow-2xl space-y-4 animate-in fade-in duration-150">
            <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-white">Delete Prediction Record?</h3>
              <p className="text-xs text-[#94A3B8] mt-1">
                Are you sure you want to permanently delete record <span className="font-mono font-semibold text-slate-300">{deleteId.substring(0, 8)}...</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2 rounded-lg bg-[#0D131F] hover:bg-[#1E293B] border border-[#1E293B] text-xs font-semibold text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Detail Modal */}
      {selectedPrediction && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#111827] border border-[#1E293B] rounded-xl p-6 shadow-2xl space-y-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400">
                  RECORD DETAILS • {selectedPrediction.id.substring(0, 8)}
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Customer {selectedPrediction.customer_id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPrediction(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#94A3B8] block">Prediction Outcome</span>
                <span className="text-base font-bold font-mono text-white mt-0.5 block">
                  {selectedPrediction.predicted_label}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
                <span className="text-[#94A3B8] block">Churn Probability</span>
                <span className="text-base font-bold font-mono text-indigo-400 mt-0.5 block">
                  {selectedPrediction.churn_percentage}%
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-white">Suggested Retention Playbooks</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {selectedPrediction.retention_actions.map((act, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#0D131F] border border-[#1E293B] flex items-start gap-2"
                  >
                    <span className="text-indigo-400 font-bold leading-none mt-0.5">•</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-3 border-t border-[#1E293B]">
              <button
                onClick={() => setSelectedPrediction(null)}
                className="px-4 py-2 bg-[#0D131F] hover:bg-[#1E293B] border border-[#1E293B] text-slate-200 text-xs font-semibold rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
