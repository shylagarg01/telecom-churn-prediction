import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowUpDown,
  RefreshCw,
  X,
  CreditCard,
  Wifi,
  Phone,
  Shield,
  Calendar,
} from 'lucide-react';
import { api } from '../services/api';
import { CustomerRecord, CustomerListResponse } from '../types';

export const Customers: React.FC = () => {
  const [data, setData] = useState<CustomerListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>('');
  const [churnFilter, setChurnFilter] = useState<string>('all');
  const [contractFilter, setContractFilter] = useState<string>('all');
  const [internetFilter, setInternetFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('MonthlyCharges');
  const [sortOrder, setSortOrder] = useState<string>('desc');

  // Customer Detail Drawer State
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCustomers({
        page,
        page_size: pageSize,
        search: search.trim() || undefined,
        churn: churnFilter,
        contract: contractFilter,
        internet_service: internetFilter,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch customer records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, pageSize, churnFilter, contractFilter, internetFilter, sortBy, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const handleSortToggle = (col: string) => {
    if (sortBy === col) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  const handleExportCsv = () => {
    const url = api.exportCustomersCsvUrl({
      search: search.trim() || undefined,
      churn: churnFilter,
      contract: contractFilter,
    });
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-primary-light" />
            Customer Explorer
          </h2>
          <p className="text-xs text-foreground-muted mt-0.5">
            Live database records from cleaned IBM Telco dataset • {data ? data.total_records.toLocaleString() : '7,021'} Total Customers
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-3.5 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-accent-cyan" />
          Export Filtered CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-card border border-border rounded-xl space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-foreground-subtle absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Customer ID (e.g. 7590-VHVEG)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-foreground-subtle focus:outline-none focus:border-primary font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Churn Filter */}
            <select
              value={churnFilter}
              onChange={(e) => {
                setChurnFilter(e.target.value);
                setPage(1);
              }}
              className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
            >
              <option value="all">Churn: All</option>
              <option value="Yes">Churned: Yes</option>
              <option value="No">Churned: No (Retained)</option>
            </select>

            {/* Contract Filter */}
            <select
              value={contractFilter}
              onChange={(e) => {
                setContractFilter(e.target.value);
                setPage(1);
              }}
              className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
            >
              <option value="all">Contract: All</option>
              <option value="Month-to-month">Month-to-month</option>
              <option value="One year">One year</option>
              <option value="Two year">Two year</option>
            </select>

            {/* Internet Filter */}
            <select
              value={internetFilter}
              onChange={(e) => {
                setInternetFilter(e.target.value);
                setPage(1);
              }}
              className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
            >
              <option value="all">Internet: All</option>
              <option value="Fiber optic">Fiber optic</option>
              <option value="DSL">DSL</option>
              <option value="No">No Internet</option>
            </select>

            {/* Page Size */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-background border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>

            <button
              type="submit"
              className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              Apply Filter
            </button>
          </div>
        </form>
      </div>

      {/* Customer Data Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-background/50 text-foreground-subtle font-semibold">
                <th className="py-3 px-4">
                  <button
                    onClick={() => handleSortToggle('customerID')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    Customer ID <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Contract</th>
                <th className="py-3 px-3">
                  <button
                    onClick={() => handleSortToggle('tenure')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    Tenure <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">Internet</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3">
                  <button
                    onClick={() => handleSortToggle('MonthlyCharges')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    Monthly <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    onClick={() => handleSortToggle('TotalCharges')}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    Total Charges <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                [...Array(pageSize)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-3.5 px-4">
                      <div className="h-4 bg-background/60 rounded" />
                    </td>
                  </tr>
                ))
              ) : data && data.customers.length > 0 ? (
                data.customers.map((c) => (
                  <tr
                    key={c.customerID}
                    className="hover:bg-card-hover/60 transition-colors group"
                  >
                    <td className="py-3 px-4 font-mono font-medium text-white">{c.customerID}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.Churn === 'Yes'
                            ? 'bg-status-danger/15 text-status-danger border border-status-danger/30'
                            : 'bg-status-success/15 text-status-success border border-status-success/30'
                        }`}
                      >
                        {c.Churn === 'Yes' ? 'CHURNED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-foreground-muted">{c.Contract}</td>
                    <td className="py-3 px-3 font-mono text-white">{c.tenure} mos</td>
                    <td className="py-3 px-3 text-foreground-muted">{c.InternetService}</td>
                    <td className="py-3 px-3 text-foreground-muted truncate max-w-[130px]">
                      {c.PaymentMethod.replace(' (automatic)', '')}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-white">
                      ${c.MonthlyCharges.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 font-mono text-foreground-muted">
                      ${c.TotalCharges.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedCustomer(c)}
                        className="px-2.5 py-1 rounded bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white transition-colors inline-flex items-center gap-1 text-[11px]"
                      >
                        <Eye className="w-3 h-3 text-primary-light" /> View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-foreground-muted">
                    No customer records matched your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {data && (
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground-muted">
            <div>
              Showing{' '}
              <span className="font-semibold text-white">
                {Math.min((page - 1) * pageSize + 1, data.total_records)}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-white">
                {Math.min(page * pageSize, data.total_records)}
              </span>{' '}
              of <span className="font-semibold text-white">{data.total_records.toLocaleString()}</span> customers
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 rounded-lg bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-white px-2">
                Page {page} of {data.total_pages}
              </span>
              <button
                disabled={page >= data.total_pages}
                onClick={() => setPage(page + 1)}
                className="p-1.5 rounded-lg bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer Detail Modal / Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary-light font-bold font-mono">
                  {selectedCustomer.customerID.substring(0, 2)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Customer {selectedCustomer.customerID}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedCustomer.Churn === 'Yes'
                          ? 'bg-status-danger/15 text-status-danger border border-status-danger/30'
                          : 'bg-status-success/15 text-status-success border border-status-success/30'
                      }`}
                    >
                      {selectedCustomer.Churn === 'Yes' ? 'CHURNED' : 'ACTIVE'}
                    </span>
                  </h3>
                  <p className="text-xs text-foreground-subtle">
                    {selectedCustomer.gender} • {selectedCustomer.SeniorCitizen ? 'Senior (65+)' : 'Non-Senior'} • {selectedCustomer.tenure} months tenure
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-foreground-muted hover:text-white hover:bg-background border border-transparent hover:border-border transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Customer Profile Details */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Account & Financial Overview */}
              <div>
                <h4 className="text-xs font-semibold text-foreground-subtle uppercase tracking-wider mb-2.5">
                  Account & Financials
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                    <span className="text-[11px] text-foreground-subtle">Monthly Charges</span>
                    <div className="text-base font-bold font-mono text-white mt-0.5">
                      ${selectedCustomer.MonthlyCharges.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                    <span className="text-[11px] text-foreground-subtle">Total Charges</span>
                    <div className="text-base font-bold font-mono text-white mt-0.5">
                      ${selectedCustomer.TotalCharges.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                    <span className="text-[11px] text-foreground-subtle">Contract</span>
                    <div className="text-xs font-semibold text-white mt-1">
                      {selectedCustomer.Contract}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-background/60 border border-border/60">
                    <span className="text-[11px] text-foreground-subtle">Payment Method</span>
                    <div className="text-xs font-semibold text-white mt-1 truncate">
                      {selectedCustomer.PaymentMethod}
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Subscriptions */}
              <div>
                <h4 className="text-xs font-semibold text-foreground-subtle uppercase tracking-wider mb-2.5">
                  Telecom & Digital Add-ons
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Phone Service:</span>
                    <span className="font-semibold text-white">{selectedCustomer.PhoneService}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Multiple Lines:</span>
                    <span className="font-semibold text-white">{selectedCustomer.MultipleLines}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Internet Service:</span>
                    <span className="font-semibold text-accent-cyan">{selectedCustomer.InternetService}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Online Security:</span>
                    <span className="font-semibold text-white">{selectedCustomer.OnlineSecurity}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Online Backup:</span>
                    <span className="font-semibold text-white">{selectedCustomer.OnlineBackup}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Device Protection:</span>
                    <span className="font-semibold text-white">{selectedCustomer.DeviceProtection}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Tech Support:</span>
                    <span className="font-semibold text-white">{selectedCustomer.TechSupport}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Streaming TV:</span>
                    <span className="font-semibold text-white">{selectedCustomer.StreamingTV}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-background/40 border border-border/40 flex justify-between">
                    <span className="text-foreground-muted">Streaming Movies:</span>
                    <span className="font-semibold text-white">{selectedCustomer.StreamingMovies}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-background/80 border-t border-border flex justify-end gap-2.5">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-card hover:bg-card-hover border border-border text-foreground-muted hover:text-white text-xs font-semibold rounded-lg transition-colors"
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
