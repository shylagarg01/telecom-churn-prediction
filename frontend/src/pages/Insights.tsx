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
        <div className="h-24 bg-card rounded-2xl border border-border" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-card rounded-2xl border border-border" />
          <div className="h-64 bg-card rounded-2xl border border-border" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-card border border-border rounded-xl">
        <AlertOctagon className="w-10 h-10 text-status-warning mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">Error Loading Insights</h3>
        <p className="text-sm text-foreground-muted mb-4">{error}</p>
        <button
          onClick={fetchInsights}
          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg"
        >
          <RefreshCw className="w-3.5 h-3.5 inline mr-1" /> Retry
        </button>
      </div>
    );
  }

  const activeFinding =
    data.findings.find((f) => f.id === activeFindingId) || data.findings[0];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Lightbulb className="w-6 h-6 text-primary-light" />
            Executive Business Intelligence & Retention Playbooks
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Empirical discoveries derived across 7,021 customer accounts in the IBM Telco dataset
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-accent-cyan bg-card px-3 py-1.5 rounded-lg border border-border">
          {data.total_analyzed_customers.toLocaleString()} Accounts Analyzed
        </div>
      </div>

      {/* Strategic Playbooks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List of Findings */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-subtle block px-1">
            Empirical Findings & Retention Vectors
          </span>

          {data.findings.map((finding) => {
            const isSelected = activeFindingId === finding.id;
            return (
              <div
                key={finding.id}
                onClick={() => setActiveFindingId(finding.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-card border-primary shadow-lg shadow-primary/10'
                    : 'bg-card/60 hover:bg-card border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                      finding.severity === 'critical'
                        ? 'bg-status-danger/15 text-status-danger border-status-danger/30'
                        : finding.severity === 'high'
                        ? 'bg-status-warning/15 text-status-warning border-status-warning/30'
                        : finding.severity === 'positive'
                        ? 'bg-status-success/15 text-status-success border-status-success/30'
                        : 'bg-primary/15 text-primary-light border-primary/30'
                    }`}
                  >
                    {finding.severity.toUpperCase()}
                  </span>

                  <span className="text-xs font-mono font-bold text-white">
                    {finding.statistic}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white mb-1">{finding.title}</h4>
                <p className="text-[11px] text-foreground-muted line-clamp-2">
                  {finding.summary}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Detail Card for Selected Finding */}
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <span className="text-[10px] font-mono uppercase text-foreground-subtle">
                PLAYBOOK DEEP DIVE • {activeFinding.id.toUpperCase()}
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                {activeFinding.title}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs text-foreground-subtle block">{activeFinding.metric_label}</span>
              <span className="text-lg font-bold font-mono text-accent-cyan">
                {activeFinding.statistic}
              </span>
            </div>
          </div>

          {/* Narrative Summary */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-white">Statistical Observation</h4>
            <p className="text-xs text-foreground-muted leading-relaxed bg-background/60 p-4 rounded-xl border border-border/80">
              {activeFinding.summary}
            </p>
          </div>

          {/* Actionable Strategic Recommendation */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-status-success flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Actionable Retention Strategy
            </h4>
            <div className="p-4 rounded-xl bg-status-success/10 border border-status-success/30 text-xs text-white leading-relaxed">
              {activeFinding.recommendation}
            </div>
          </div>

          {/* Comparative Data Breakdown */}
          {activeFinding.data_points && (
            <div className="space-y-2 pt-2 border-t border-border/80">
              <h4 className="text-xs font-semibold text-white">Empirical Breakdown</h4>
              <div className="grid grid-cols-2 gap-3">
                {activeFinding.data_points.map((dp: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-background/50 border border-border/60 text-xs"
                  >
                    <span className="text-foreground-muted text-[11px] block">{dp.category}</span>
                    <div className="text-base font-bold font-mono text-white mt-0.5">
                      {dp.churn_rate !== undefined ? `${dp.churn_rate}% Churn` : `$${dp.avg_price}/mo`}
                    </div>
                    {dp.total && (
                      <span className="text-[10px] text-foreground-subtle">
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
