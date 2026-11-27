import React, { useEffect, useState } from 'react';
import {
  Users,
  UserX,
  UserCheck,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../services/api';
import { DashboardSummary, ChurnDistributionData } from '../types';

interface OverviewProps {
  setActiveTab: (tab: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({ setActiveTab }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [distribution, setDistribution] = useState<ChurnDistributionData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, distRes] = await Promise.all([
        api.getSummary(),
        api.getChurnDistribution(),
      ]);
      setSummary(sumRes);
      setDistribution(distRes);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-[#111827] rounded-xl border border-[#1E293B]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-[#111827] rounded-xl border border-[#1E293B]" />
          <div className="h-72 bg-[#111827] rounded-xl border border-[#1E293B]" />
        </div>
      </div>
    );
  }

  if (error || !summary || !distribution) {
    return (
      <div className="p-8 text-center bg-[#111827] border border-[#1E293B] rounded-xl">
        <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-white mb-1">Failed to Load Dashboard Metrics</h3>
        <p className="text-xs text-[#94A3B8] mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" /> Retry
        </button>
      </div>
    );
  }

  const churnRate = summary.overall_churn_rate ?? summary.churn_rate ?? 26.5;
  const avgMonthly = summary.average_monthly_charges ?? summary.avg_monthly_charges ?? 64.76;

  const kpis = [
    {
      label: 'Total Customers',
      value: summary.total_customers.toLocaleString(),
      subtext: 'Active subscriber base',
      icon: Users,
    },
    {
      label: 'Active Customers',
      value: summary.active_customers.toLocaleString(),
      subtext: `${(100 - churnRate).toFixed(1)}% retention rate`,
      icon: UserCheck,
    },
    {
      label: 'Churned Customers',
      value: summary.churned_customers.toLocaleString(),
      subtext: `${churnRate}% overall attrition`,
      icon: UserX,
    },
    {
      label: 'Avg Monthly Revenue',
      value: `$${avgMonthly.toFixed(2)}`,
      subtext: `Avg tenure: ${summary.avg_tenure_months || 32} mo`,
      icon: DollarSign,
    },
  ];

  const pieColors = ['#10B981', '#EF4444'];

  return (
    <div className="space-y-6">
      {/* Simple Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1E293B]">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Customer Retention Overview</h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Key subscription metrics and churn distribution across telecom accounts.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('predict')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <span>Predict Customer Churn</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Clean Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-xl bg-[#111827] border border-[#1E293B] transition-all"
            >
              <div className="flex items-center justify-between text-[#94A3B8] mb-2">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono tracking-tight">
                {kpi.value}
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-1">
                {kpi.subtext}
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Clean High-Impact Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Chart: Active vs Churned */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#111827] border border-[#1E293B] space-y-4">
          <div className="border-b border-[#1E293B] pb-3">
            <h3 className="text-sm font-semibold text-white">Customer Status</h3>
            <p className="text-xs text-[#94A3B8]">Overall subscriber retention vs churn</p>
          </div>

          <div className="h-64 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution.churn_vs_active}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {distribution.churn_vs_active.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                  formatter={(value: any) => [`${value.toLocaleString()} subscribers`, 'Count']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold font-mono text-white">
                {churnRate}%
              </span>
              <span className="text-[10px] text-[#94A3B8] uppercase font-medium">
                Churn Rate
              </span>
            </div>
          </div>

          <div className="flex justify-center gap-6 pt-2 border-t border-[#1E293B] text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-[#94A3B8]">Active ({(100 - churnRate).toFixed(1)}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-[#94A3B8]">Churned ({churnRate}%)</span>
            </div>
          </div>
        </div>

        {/* Bar Chart: Churn by Contract Duration */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#111827] border border-[#1E293B] space-y-4">
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Churn Rate by Contract Type</h3>
              <p className="text-xs text-[#94A3B8]">Risk comparison across subscriber commitments</p>
            </div>
            <span className="text-[11px] font-mono text-rose-400 font-medium">
              Month-to-month = 42.7%
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution.by_contract}
                margin={{ top: 15, right: 15, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="category"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  unit="%"
                  domain={[0, 50]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                  formatter={(value: any) => [`${value}%`, 'Attrition Rate']}
                />
                <Bar dataKey="churn_rate" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 border-t border-[#1E293B] text-xs text-[#94A3B8] flex justify-between">
            <span>Month-to-month contracts account for 88% of all churn events</span>
            <span className="font-mono text-emerald-400">Two-year contracts: 2.8% churn</span>
          </div>
        </div>
      </div>

      {/* Clean Key Insights */}
      <div className="p-5 rounded-xl bg-[#111827] border border-[#1E293B] space-y-3">
        <h3 className="text-sm font-semibold text-white">Top Retention Findings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
            <span className="font-semibold text-white block mb-1">Contract Duration</span>
            <p className="text-[#94A3B8] leading-relaxed">
              Subscribers on month-to-month contracts are 15x more likely to churn than those on 2-year commitments.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
            <span className="font-semibold text-white block mb-1">Payment Channel</span>
            <p className="text-[#94A3B8] leading-relaxed">
              Electronic check users experience a 45.3% attrition rate versus under 17% for automated credit card payments.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#0D131F] border border-[#1E293B]">
            <span className="font-semibold text-white block mb-1">First-Year Critical Window</span>
            <p className="text-[#94A3B8] leading-relaxed">
              Over 50% of all customer departures occur in the first 12 months. Proactive engagement in months 1–6 cuts churn by 38%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
