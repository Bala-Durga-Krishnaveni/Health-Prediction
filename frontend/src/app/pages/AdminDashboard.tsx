import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Activity,
  Eye,
  Database,
  Heart,
  RefreshCw,
  Download,
  BarChart2,
  FileSpreadsheet,
  TrendingUp,
  Bell,
  AlertCircle,
  CheckCircle,
  Clock,
  LogOut,
  Upload,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../auth/authservice';
import ClusterDistributionChart from '../components/analytics/ClusterDistributionChart';
import AgeRiskChart from '../components/analytics/AgeRiskChart';

type Period = 'today' | 'week' | 'month' | 'all';
type Tab = 'overview' | 'bulk' | 'activity' | 'analytics' | 'alerts';

interface ActivityItem {
  id: number;
  type: 'anemia' | 'pcod' | 'combined';
  userId: number;
  userName: string;
  result: string;
  timestamp: string;
  verified: boolean;
}

interface ClusterStats {
  anemiaHighRisk: number;
  anemiaMediumRisk: number;
  anemiaLowRisk: number;
  pcodHighRisk: number;
  pcodMediumRisk: number;
  pcodLowRisk: number;
}

interface DashboardStats {
  totalUsers: number;
  anemiaChecks: number;
  pcodChecks: number;
  combinedChecks: number;
  blockchainRecords: number;
  recentActivity: ActivityItem[];
  clusterStats: ClusterStats;
}

const PERIOD_LABELS: Record<Period, string> = {
  today: 'Today',
  week: 'This week',
  month: 'This month',
  all: 'All time',
};

const RiskRow = ({
  label,
  count,
  total,
  barColor,
}: {
  label: string;
  count: number;
  total: number;
  barColor: string;
}) => {
  const pct = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="text-gray-900 font-bold">{count}</span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-pink-50 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<Period>('week');
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [lastSynced, setLastSynced] = useState<Date>(new Date());
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvPreviewRows, setCsvPreviewRows] = useState<string[][]>([]);
  const [live, setLive] = useState<any>(null);
  const [bulkResults, setBulkResults] = useState<any[]>([]);
  const [bulkMessage, setBulkMessage] = useState('');

  const adminFetch = useCallback((path: string, options: RequestInit = {}) =>
    fetch(`http://localhost:5000/api/admin/${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    }), []);

  const loadDashboardData = useCallback(
    async (isManual = false, silent = false) => {
      try {
        if (isManual) setRefreshing(true);
        else if (!silent) setLoading(true);
        setError(null);

        const token = localStorage.getItem('auth_token');
        if (!token) {
          navigate('/admin-login');
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/admin/dashboard?period=${timeFilter}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          }
        );

        if (response.status === 401 || response.status === 403) {
          logout();
          navigate('/admin-login');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load dashboard data');
        }

        const data = await response.json();
        setStats(data);
        const liveResponse = await adminFetch(`live?period=${timeFilter}`);
        if (!liveResponse.ok) throw new Error('Failed to load live data');
        setLive(await liveResponse.json());
        setLastSynced(new Date());
      } catch (err) {
        console.error('Error loading dashboard:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [timeFilter, navigate, logout]
  );

  useEffect(() => {
    loadDashboardData();
    const timer = setInterval(() => loadDashboardData(false, true), 10000);
    return () => clearInterval(timer);
  }, [loadDashboardData]);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore network error on logout
    } finally {
      logout();
      navigate('/admin-login');
    }
  };

  const downloadFile = (content: Blob, name: string) => {
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportReport = async () => {
    try {
      const response = await adminFetch(`export?period=${timeFilter}`);
      if (!response.ok) throw new Error();
      downloadFile(await response.blob(), `womens-health-report-${timeFilter}.csv`);
    } catch {
      window.alert('Export failed. Check that the backend is running.');
    }
  };

  const downloadBulk = () => {
    const keys = ['row', 'name', 'age', 'hemoglobin', 'anaemia', 'anaemiaRisk', 'pcodRisk', 'error'];
    const cell = (v: unknown) => {
      const t = String(v ?? '');
      return `"${(/^[=+\-@]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`;
    };
    const text = [keys, ...bulkResults.map((r) => keys.map((k) => r[k]))]
      .map((r) => r.map(cell).join(','))
      .join('\n');
    downloadFile(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8;' }), 'bulk-results.csv');
  };

  const analyseFile = async (file: File) => {
    setBulkResults([]);
    setBulkMessage('Analysing…');
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await adminFetch('bulk', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setBulkResults(data.results);
      setBulkMessage(`${data.results.length} rows analysed${data.skipped ? `, ${data.skipped} skipped (limit 5000)` : ''}.`);
    } catch (err) {
      setBulkMessage(err instanceof Error ? err.message : 'Analysis failed');
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    analyseFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .slice(0, 6)
        .map((line) => line.split(',').map((c) => c.trim()));
      setCsvPreviewRows(parsed);
    };
    reader.readAsText(file);
  };

  const anemiaTotal =
    (stats?.clusterStats?.anemiaHighRisk || 0) +
    (stats?.clusterStats?.anemiaMediumRisk || 0) +
    (stats?.clusterStats?.anemiaLowRisk || 0);

  const pcodTotal =
    (stats?.clusterStats?.pcodHighRisk || 0) +
    (stats?.clusterStats?.pcodMediumRisk || 0) +
    (stats?.clusterStats?.pcodLowRisk || 0);

  const highRiskAlerts: ActivityItem[] = live?.alerts ?? [];

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'bulk', label: 'Bulk Analysis', icon: FileSpreadsheet },
    { id: 'activity', label: 'Live Activity', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'alerts', label: 'Alerts', icon: Bell },
  ];

  if (loading && !stats) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #fff1f5 0%, #fce7f3 50%, #fdf2f8 100%)' }}
      >
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm text-rose-900 font-medium">Loading Women&apos;s Health Admin...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: 'linear-gradient(135deg, #fff1f5 0%, #fce7f3 50%, #fdf2f8 100%)' }}
      >
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full border border-pink-100 text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <p className="text-gray-900 font-bold mb-1">Unable to load dashboard</p>
          <p className="text-sm text-gray-500 mb-5">{error}</p>
          <button
            onClick={() => loadDashboardData(true)}
            className="w-full py-2.5 rounded-xl text-white font-semibold bg-[#c81e64] hover:bg-[#a61853] transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-5 md:p-8"
      style={{ background: 'linear-gradient(135deg, #fff1f5 0%, #fce7f3 55%, #ffe4ee 100%)' }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
              style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}
            >
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#3d0a24] tracking-tight">
                Women&apos;s Health Admin
              </h1>
              <p className="text-xs text-rose-900/60 mt-0.5">
                Last synced {lastSynced.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100/90 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>

            <button
              onClick={() => loadDashboardData(true)}
              title="Refresh data"
              className="w-10 h-10 rounded-xl bg-white border border-pink-100 shadow-sm flex items-center justify-center text-[#be185d] hover:bg-pink-50 transition"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={handleExportReport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-95 transition"
              style={{ background: 'linear-gradient(135deg, #d61f69, #be185d)' }}
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>

            <button
              onClick={handleLogout}
              title="Logout"
              className="w-10 h-10 rounded-xl bg-white border border-pink-100 shadow-sm flex items-center justify-center text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Pill Bar */}
        <div className="bg-white rounded-2xl p-2 shadow-sm border border-pink-100 flex items-center gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-[#5b2139] hover:bg-pink-50'
                }`}
                style={
                  active
                    ? { background: 'linear-gradient(135deg, #d61f69, #be185d)' }
                    : undefined
                }
              >
                <Icon className="w-4 h-4" />
                {label}
                {id === 'alerts' && highRiskAlerts.length > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-rose-100 text-rose-600'
                    }`}
                  >
                    {highRiskAlerts.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Period Filter Row */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm font-medium text-[#6b364d]">Period:</span>
          {(['today', 'week', 'month', 'all'] as Period[]).map((period) => {
            const active = timeFilter === period;
            return (
              <button
                key={period}
                onClick={() => setTimeFilter(period)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition border ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-[#5b2139] border-pink-100 hover:bg-pink-50'
                }`}
                style={
                  active
                    ? { background: 'linear-gradient(135deg, #d61f69, #be185d)' }
                    : undefined
                }
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  label: 'Total Users',
                  sub: 'All time',
                  value: stats?.totalUsers ?? 0,
                  icon: Users,
                },
                {
                  label: 'Anemia Checks',
                  sub: PERIOD_LABELS[timeFilter],
                  value: stats?.anemiaChecks ?? 0,
                  icon: Activity,
                },
                {
                  label: 'PCOD Checks',
                  sub: PERIOD_LABELS[timeFilter],
                  value: stats?.pcodChecks ?? 0,
                  icon: Eye,
                },
                {
                  label: 'Combined',
                  sub: PERIOD_LABELS[timeFilter],
                  value: stats?.combinedChecks ?? 0,
                  icon: Database,
                },
              ].map(({ label, sub, value, icon: Icon }) => (
                <div
                  key={label}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100 flex items-center gap-4 hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#c81e64] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#2b0b19] leading-none">
                      {value}
                    </p>
                    <p className="text-sm font-bold text-[#4a1c31] mt-1.5">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* 2 Risk Distribution Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
                <div className="flex items-center gap-2 mb-5">
                  <Activity className="w-5 h-5 text-[#c81e64]" />
                  <h2 className="text-base font-bold text-[#3d0a24]">
                    Anemia Risk Distribution
                  </h2>
                </div>
                <div className="space-y-4">
                  <RiskRow
                    label="High Risk"
                    count={stats?.clusterStats?.anemiaHighRisk ?? 0}
                    total={anemiaTotal}
                    barColor="#ef4444"
                  />
                  <RiskRow
                    label="Medium Risk"
                    count={stats?.clusterStats?.anemiaMediumRisk ?? 0}
                    total={anemiaTotal}
                    barColor="#f97316"
                  />
                  <RiskRow
                    label="Low Risk"
                    count={stats?.clusterStats?.anemiaLowRisk ?? 0}
                    total={anemiaTotal}
                    barColor="#10b981"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
                <div className="flex items-center gap-2 mb-5">
                  <Heart className="w-5 h-5 text-[#c81e64]" />
                  <h2 className="text-base font-bold text-[#3d0a24]">
                    PCOD Risk Distribution
                  </h2>
                </div>
                <div className="space-y-4">
                  <RiskRow
                    label="High Risk"
                    count={stats?.clusterStats?.pcodHighRisk ?? 0}
                    total={pcodTotal}
                    barColor="#ef4444"
                  />
                  <RiskRow
                    label="Medium Risk"
                    count={stats?.clusterStats?.pcodMediumRisk ?? 0}
                    total={pcodTotal}
                    barColor="#f97316"
                  />
                  <RiskRow
                    label="Low Risk"
                    count={stats?.clusterStats?.pcodLowRisk ?? 0}
                    total={pcodTotal}
                    barColor="#10b981"
                  />
                </div>
              </div>
            </div>

            {/* Compact Recent Activity */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#3d0a24]">Recent Screenings</h2>
                <button
                  onClick={() => setActiveTab('activity')}
                  className="text-xs font-semibold text-[#c81e64] hover:underline"
                >
                  View all →
                </button>
              </div>
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                <div className="divide-y divide-pink-50">
                  {stats.recentActivity.slice(0, 5).map((item) => (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-lg bg-pink-50 text-[#c81e64] text-xs font-bold uppercase">
                          {item.type}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{item.userName}</p>
                          <p className="text-xs text-gray-500">{item.result || 'Recorded'}</p>
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 py-6 text-center">
                  No screenings recorded yet for this period.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'bulk' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#3d0a24]">Bulk Analysis</h2>
              <p className="text-sm text-gray-500 mt-1">
                Upload a CSV with age and hemoglobin columns. Optional: name, height, weight, bmi, cycle_length, bleeding_days, cycle_regularity.
              </p>
            </div>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-pink-200 rounded-2xl p-10 bg-pink-50/40 hover:bg-pink-50 cursor-pointer transition">
              <Upload className="w-8 h-8 text-[#c81e64] mb-2" />
              <span className="text-sm font-semibold text-[#4a1c31]">
                {csvFileName || 'Click to choose a CSV file'}
              </span>
              <span className="text-xs text-gray-400 mt-1">CSV files supported</span>
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
            </label>

            {csvPreviewRows.length > 0 && (
              <div className="overflow-x-auto border border-pink-100 rounded-xl">
                <table className="w-full text-xs text-left">
                  <tbody>
                    {csvPreviewRows.map((row, idx) => (
                      <tr key={idx} className={idx === 0 ? 'bg-pink-50 font-bold text-[#4a1c31]' : 'border-t border-pink-50'}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-2 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'bulk' && bulkMessage && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-[#4a1c31]">{bulkMessage}</p>
              {bulkResults.length > 0 && (
                <button onClick={downloadBulk} className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#c81e64]">
                  Download results CSV
                </button>
              )}
            </div>
            {bulkResults.length > 0 && (
              <div className="overflow-auto max-h-96">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-pink-50">
                      {['Row', 'Name', 'Age', 'Hb', 'Anaemia', 'Anaemia risk', 'PCOD risk'].map((h) => (
                        <th key={h} className="px-3 py-2">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bulkResults.slice(0, 100).map((r) => (
                      <tr key={r.row} className="border-t border-pink-50">
                        {[r.row, r.name, r.age, r.hemoglobin, r.anaemia ?? r.error, r.anaemiaRisk, r.pcodRisk].map((v, i) => (
                          <td key={i} className="px-3 py-2">{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
            <h2 className="text-lg font-bold text-[#3d0a24] mb-4">Live Activity</h2>
            {live?.activity?.length > 0 ? (
              <div className="space-y-3">
                {live.activity.map((item: ActivityItem) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-pink-50/50 border border-pink-100"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#c81e64] shadow-sm">
                        {item.type === 'anemia' ? (
                          <Activity className="w-4 h-4" />
                        ) : item.type === 'pcod' ? (
                          <Heart className="w-4 h-4" />
                        ) : (
                          <Database className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{item.userName}</p>
                        <p className="text-xs text-gray-500">
                          {item.type.toUpperCase()} Check — {item.result || 'Recorded'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.verified ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-500" />
                      )}
                      <span className="text-xs text-gray-500">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-10 text-sm">No recent activity yet.</p>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
              <h3 className="text-base font-bold text-[#3d0a24] mb-4">Cluster Distribution</h3>
              <ClusterDistributionChart data={live?.distribution ?? []} />
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
              <h3 className="text-base font-bold text-[#3d0a24] mb-4">Age vs Risk</h3>
              <AgeRiskChart data={live?.ageRisk ?? []} />
            </div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
            <h2 className="text-lg font-bold text-[#3d0a24] mb-4">High-Risk Alerts</h2>
            {highRiskAlerts.length > 0 ? (
              <div className="space-y-3">
                {highRiskAlerts.map((alert) => (
                  <div
                    key={`${alert.type}-${alert.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-rose-50 border border-rose-200"
                  >
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-rose-900">{alert.userName}</p>
                        <p className="text-xs text-rose-700">
                          {alert.type.toUpperCase()} — {alert.result}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-rose-600 font-medium">
                      {new Date(alert.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No high-risk alerts right now</p>
                <p className="text-xs text-gray-400 mt-1">
                  New high-risk screenings will appear here automatically.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
