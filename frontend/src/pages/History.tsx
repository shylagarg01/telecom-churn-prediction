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
} from 'lucide-react';
import { api } from '../services/api';
import { PredictionHistoryItem, PredictionResult } from '../types';

export const History: React.FC = () => {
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
    try {
      await api.deletePrediction(id);
      setDeleteId(null);
      fetchHistory();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleExportCsv = () => {
    window.open(api.exportPredictionsCsvUrl(), '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <HistoryIcon className="w-6 h-6 text-primary-light" />
            Prediction Audit Trail & History
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Persistent log of all customer predictions evaluated across models
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-3.5 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-accent-cyan" />
          Export History to CSV
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 bg-card border border-border rounded-xl">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-foreground-subtle absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by customer ID or prediction ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-foreground-subtle focus:outline-none focus:border-primary font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setPage(1);
              }}
              className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
            >
              <option value="all">Risk Level: All</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>

            <button
              type="submit"
              className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-background/50 text-foreground-subtle font-semibold">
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
            <tbody className="divide-y divide-border/60">
              {loading ? (
                [...Array(pageSize)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-3 px-4">
                      <div className="h-4 bg-background/60 rounded" />
                    </td>
                  </tr>
                ))
              ) : predictions.length > 0 ? (
                predictions.map((p) => (
                  <tr key={p.id} className="hover:bg-card-hover/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-foreground-subtle truncate max-w-[120px]">
                      {p.id.substring(0, 8)}...
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-white">{p.customer_id}</td>
                    <td className="py-3 px-3 font-semibold text-white">
                      {p.predicted_churn === 1 ? 'Likely to Churn' : 'Retained'}
                    </td>
                    <td className="py-3 px-3 font-mono text-white">{p.churn_probability}%</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.risk_level === 'High'
                            ? 'bg-status-danger/15 text-status-danger border border-status-danger/30'
                            : p.risk_level === 'Medium'
                            ? 'bg-status-warning/15 text-status-warning border border-status-warning/30'
                            : 'bg-status-success/15 text-status-success border border-status-success/30'
                        }`}
                      >
                        {p.risk_level.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-foreground-muted">{p.contract}</td>
                    <td className="py-3 px-3 font-mono text-white">${p.monthly_charges.toFixed(2)}</td>
                    <td className="py-3 px-3 text-foreground-subtle font-mono text-[11px]">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleViewDetail(p.id)}
                        className="p-1 rounded bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white transition-colors"
                        title="View Full Report"
                      >
                        <Eye className="w-3.5 h-3.5 text-primary-light" />
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id)}
                        className="p-1 rounded bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-status-danger transition-colors"
                        title="Delete Prediction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-foreground-muted">
                    No predictions found matching your query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-foreground-muted">
          <div>
            Total Logged Predictions:{' '}
            <span className="font-semibold text-white">{totalRecords}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 rounded-lg bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-white px-2">
              Page {page} of {totalPages || 1}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded-lg bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-full bg-status-danger/10 border border-status-danger/20 flex items-center justify-center text-status-danger mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-white">Delete Prediction Record?</h3>
              <p className="text-xs text-foreground-muted mt-1">
                Are you sure you want to permanently delete record <span className="font-mono text-white">{deleteId.substring(0, 8)}...</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2 rounded-lg bg-card hover:bg-card-hover border border-border text-xs font-semibold text-foreground-muted hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2 rounded-lg bg-status-danger hover:bg-status-danger/80 text-xs font-semibold text-white transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Detail Modal */}
      {selectedPrediction && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <span className="text-[10px] font-mono uppercase text-foreground-subtle">
                  RECORD DETAILS • {selectedPrediction.id.substring(0, 8)}
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Customer {selectedPrediction.customer_id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPrediction(null)}
                className="p-1 rounded-lg text-foreground-muted hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                <span className="text-foreground-subtle block">Prediction Outcome</span>
                <span className="text-base font-bold font-mono text-white mt-0.5 block">
                  {selectedPrediction.predicted_label}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                <span className="text-foreground-subtle block">Churn Probability</span>
                <span className="text-base font-bold font-mono text-status-warning mt-0.5 block">
                  {selectedPrediction.churn_percentage}%
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-white">Suggested Retention Actions</h4>
              <ul className="space-y-1.5 text-xs text-foreground-muted">
                {selectedPrediction.retention_actions.map((act, idx) => (
                  <li
                    key={idx}
                    className="p-2 rounded-lg bg-background/40 border border-border/40 flex items-start gap-2"
                  >
                    <span className="text-primary-light">•</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-2 border-t border-border/80">
              <button
                onClick={() => setSelectedPrediction(null)}
                className="px-4 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg"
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
