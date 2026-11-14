import React, { useEffect, useState } from 'react';
import {
  Users,
  UserX,
  UserCheck,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  Clock,
  ShieldAlert,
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
  AreaChart,
  Area,
  Legend,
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-card border border-border/60" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-xl bg-card border border-border/60" />
          <div className="h-80 rounded-xl bg-card border border-border/60" />
        </div>
      </div>
    );
  }

  if (error || !summary || !distribution) {
    return (
      <div className="p-8 text-center bg-card border border-border rounded-xl">
        <AlertTriangle className="w-10 h-10 text-status-warning mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">Failed to Load Dashboard</h3>
        <p className="text-sm text-foreground-muted mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Customers',
      value: summary.total_customers.toLocaleString(),
      subtext: 'Cleaned verified records',
      icon: Users,
      color: 'text-white',
      accent: 'border-l-primary',
    },
    {
      label: 'Churned Customers',
      value: summary.churned_customers.toLocaleString(),
      subtext: `${summary.overall_churn_rate}% total attrition`,
      icon: UserX,
      color: 'text-status-danger',
      accent: 'border-l-status-danger',
    },
    {
      label: 'Active Customers',
      value: summary.active_customers.toLocaleString(),
      subtext: `${(100 - summary.overall_churn_rate).toFixed(1)}% retained`,
      icon: UserCheck,
      color: 'text-status-success',
      accent: 'border-l-status-success',
    },
    {
      label: 'Overall Churn Rate',
      value: `${summary.overall_churn_rate}%`,
      subtext: 'Benchmark baseline',
      icon: TrendingDown,
      color: 'text-primary-light',
      accent: 'border-l-primary-light',
    },
    {
      label: 'Avg Monthly Charge',
      value: `$${summary.average_monthly_charges.toFixed(2)}`,
      subtext: `Avg tenure: ${summary.avg_tenure_months} mos`,
      icon: DollarSign,
      color: 'text-accent-cyan',
      accent: 'border-l-accent-cyan',
    },
    {
      label: 'High-Risk Segment',
      value: summary.high_risk_customers_count.toLocaleString(),
      subtext: `$${(summary.monthly_revenue_at_risk / 1000).toFixed(1)}k/mo at risk`,
      icon: ShieldAlert,
      color: 'text-status-warning',
      accent: 'border-l-status-warning',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Callout */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-card via-[#162033] to-card border border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary-light">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Customer Intelligence & Churn Prediction System Active
            </h2>
            <p className="text-xs text-foreground-muted">
              Trained on IBM Telco dataset. Recall champion model deployed with 83.6% accuracy on attrition alerts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('predict')}
            className="flex-1 md:flex-none px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2"
          >
            <span>Run Prediction</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className="flex-1 md:flex-none px-3.5 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Explore Data
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className={`p-4 rounded-xl bg-card border border-border border-l-4 ${kpi.accent} shadow-sm hover:border-border-subtle transition-all`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground-muted">{kpi.label}</span>
                <Icon className="w-4 h-4 text-foreground-subtle" />
              </div>
              <div className={`text-2xl font-bold font-mono ${kpi.color}`}>{kpi.value}</div>
              <div className="text-[11px] text-foreground-subtle mt-1">{kpi.subtext}</div>
            </div>
          );
        })}
      </div>

      {/* Primary Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Churn by Contract Type (Most Significant Predictor) */}
        <div className="lg:col-span-8 p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Churn Rate by Contract Type</h3>
              <p className="text-xs text-foreground-muted">
                Month-to-month contracts exhibit 15x higher attrition hazard than 2-year contracts
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary-light border border-primary/20">
              #1 Risk Factor
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution.by_contract}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="category"
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#1E293B' }}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#1E293B' }}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1421',
                    borderColor: '#1E293B',
                    borderRadius: '8px',
                    color: '#FFF',
                    fontSize: '12px',
                  }}
                  formatter={(value: any) => [`${value}% Churn Rate`, 'Attrition Rate']}
                />
                <Bar dataKey="churn_rate" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Churn vs Retained Pie Chart */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-card border border-border flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Retention vs Churn Ratio</h3>
            <p className="text-xs text-foreground-muted">Overall customer population split</p>
          </div>

          <div className="h-52 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution.churn_vs_active}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distribution.churn_vs_active.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1421',
                    borderColor: '#1E293B',
                    borderRadius: '8px',
                    color: '#FFF',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [val.toLocaleString(), 'Customers']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/80">
            <div className="text-center">
              <span className="text-[11px] text-foreground-muted flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-status-success" /> Active
              </span>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {summary.active_customers.toLocaleString()}
              </div>
            </div>
            <div className="text-center">
              <span className="text-[11px] text-foreground-muted flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-status-danger" /> Churned
              </span>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {summary.churned_customers.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Analytics Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Churn by Tenure Groups */}
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white">Tenure Vulnerability Curve</h3>
            <p className="text-xs text-foreground-muted">Attrition risk diminishes as tenure matures</p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={distribution.by_tenure}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="category" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1421',
                    borderColor: '#1E293B',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                />
                <Area
                  type="monotone"
                  dataKey="churn_rate"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Churn by Internet Service */}
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white">Internet Service vs Churn</h3>
            <p className="text-xs text-foreground-muted">
              Fiber optic users face 41.9% churn due to high costs
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution.by_internet}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="category" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1421',
                    borderColor: '#1E293B',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                />
                <Bar dataKey="churn_rate" fill="#14B8A6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Churn by Payment Method */}
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white">Payment Method Risk</h3>
            <p className="text-xs text-foreground-muted">
              Electronic checks have 45.3% churn vs 15.2% on autopay
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution.by_payment}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 25, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} unit="%" />
                <YAxis
                  type="category"
                  dataKey="category"
                  stroke="#64748B"
                  fontSize={10}
                  tickLine={false}
                  width={75}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1421',
                    borderColor: '#1E293B',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val}%`, 'Churn Rate']}
                />
                <Bar dataKey="churn_rate" fill="#F43F5E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
