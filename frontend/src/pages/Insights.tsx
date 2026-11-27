import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  AlertOctagon,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  Wifi,
  Clock,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { BusinessInsightsResponse, BusinessFinding } from '../types';

export const Insights: React.FC = () => {
  const [data, setData] = useState<BusinessInsightsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFindingId, setActiveFindingId] = useState<string>('contract_disparity');

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getBusinessInsights();
      setData(res);
      if (res.findings.length > 0) {
        setActiveFindingId(res.findings[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch business intelligence');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-[#111827] rounded-2xl border border-[#1E293B]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-[#111827] rounded-2xl border border-[#1E293B]" />
          <div className="h-64 bg-[#111827] rounded-2xl border border-[#1E293B]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-[#111827] border border-[#1E293B] rounded-2xl shadow-xl">
        <AlertOctagon className="w-10 h-10 text-amber-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-2">Error Loading Insights</h3>
        <p className="text-xs text-[#94A3B8] mb-4">{error}</p>
        <button
          onClick={fetchInsights}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
        >
          <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" /> Retry
        </button>
      </div>
    );
  }

  const activeFinding =
    data.findings.find((f) => f.id === activeFindingId) || data.findings[0];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Retention Playbooks</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Data-backed interventions for churn reduction across high-risk subscriber segments.
          </p>
        </div>
      </div>

      {/* Strategic Playbooks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List of Findings */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] block px-1">
            Empirical Findings ({data.findings.length})
          </span>

          {data.findings.map((finding) => {
            const isSelected = activeFindingId === finding.id;
            return (
              <div
                key={finding.id}
                onClick={() => setActiveFindingId(finding.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#162032] border-indigo-500 shadow-xl ring-1 ring-indigo-500/30'
                    : 'bg-[#111827] hover:bg-[#162032] border-[#1E293B]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                      finding.severity === 'critical'
                        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        : finding.severity === 'high'
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    {finding.severity.toUpperCase()}
                  </span>

                  <span className="text-xs font-mono font-bold text-white">
                    {finding.statistic}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white mb-1">{finding.title}</h4>
                <p className="text-[11px] text-[#94A3B8] line-clamp-2">
                  {finding.summary}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Detail Card for Selected Finding */}
        <div className="lg:col-span-7 bg-[#111827] border border-[#1E293B] rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
            <div>
              <span className="text-[10px] font-mono uppercase text-cyan-400 font-semibold tracking-wider">
                PLAYBOOK SPECIFICATION • {activeFinding.id.toUpperCase()}
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                {activeFinding.title}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#94A3B8] block">{activeFinding.metric_label}</span>
              <span className="text-lg font-bold font-mono text-cyan-400">
                {activeFinding.statistic}
              </span>
            </div>
          </div>

          {/* Narrative Summary */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-white">Empirical Observation</h4>
            <p className="text-xs text-[#94A3B8] leading-relaxed bg-[#0D131F] p-4 rounded-xl border border-[#1E293B]">
              {activeFinding.summary}
            </p>
          </div>

          {/* Actionable Strategic Recommendation */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Actionable Retention Playbook
            </h4>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-white leading-relaxed font-medium">
              {activeFinding.recommendation}
            </div>
          </div>

          {/* Comparative Data Breakdown */}
          {activeFinding.data_points && (
            <div className="space-y-2 pt-2 border-t border-[#1E293B]">
              <h4 className="text-xs font-semibold text-white">Segment Comparative Breakdown</h4>
              <div className="grid grid-cols-2 gap-3">
                {activeFinding.data_points.map((dp: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#0D131F] border border-[#1E293B] text-xs"
                  >
                    <span className="text-[#94A3B8] text-[11px] block">{dp.category}</span>
                    <div className="text-base font-bold font-mono text-white mt-0.5">
                      {dp.churn_rate !== undefined ? `${dp.churn_rate}% Churn` : `$${dp.avg_price}/mo`}
                    </div>
                    {dp.total && (
                      <span className="text-[10px] text-[#64748B]">
                        {dp.total.toLocaleString()} subscribers
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
