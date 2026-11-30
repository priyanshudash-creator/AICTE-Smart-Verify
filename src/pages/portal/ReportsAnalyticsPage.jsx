import React, { useMemo, useState } from 'react';
import { Download, Printer, FileStack, CheckCircle2, AlertOctagon, FolderCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { MONTHLY_TRENDS_DATA } from '../../data/mockData';

const COLORS = ['#16A34A', '#2563EB', '#F59E0B', '#DC2626', '#64748B'];

export default function ReportsAnalyticsPage() {
  const { applications, documents, deficiencies } = useAppData();
  const { showToast } = useToast();
  const [dateRange, setDateRange] = useState('All Time');

  const trendData = useMemo(() => {
    if (dateRange === 'Last 3 Months') return MONTHLY_TRENDS_DATA.slice(-3);
    if (dateRange === 'Last 4 Months') return MONTHLY_TRENDS_DATA.slice(-4);
    return MONTHLY_TRENDS_DATA;
  }, [dateRange]);

  const approvalDist = useMemo(() => {
    const groups = {
      'Approved (Demo)': 0,
      'Under Scrutiny': 0,
      'Pending / Draft': 0,
      'Deficiency Raised': 0,
    };
    applications.forEach((a) => {
      if (a.status === 'Approved (Demo)') groups['Approved (Demo)'] += 1;
      else if (['Under Scrutiny', 'Reviewed (Demo)', 'Resubmitted'].includes(a.status))
        groups['Under Scrutiny'] += 1;
      else if (a.status === 'Deficiency Raised') groups['Deficiency Raised'] += 1;
      else groups['Pending / Draft'] += 1;
    });
    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }, [applications]);

  const deficiencyStats = useMemo(() => {
    const map = {};
    deficiencies.forEach((d) => {
      map[d.status] = (map[d.status] || 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [deficiencies]);

  const documentStats = useMemo(() => {
    const map = {};
    documents.forEach((d) => {
      map[d.status] = (map[d.status] || 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [documents]);

  const handleDownloadCsv = () => {
    const header = ['Reference', 'Institution', 'Type', 'Academic Year', 'Status', 'Last Updated'];
    const rows = applications.map((a) => [
      a.referenceNumber,
      `"${a.institutionName}"`,
      `"${a.type}"`,
      a.academicYear,
      `"${a.status}"`,
      a.lastUpdated,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SmartVerify_Demo_Analytics_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded sample CSV report from browser data.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">
            Reports &amp; Analytics (Sample Data)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Interactive compliance, approval trend, deficiency, and document statistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white"
          >
            <option value="All Time">AY 2026-27 (6 Months)</option>
            <option value="Last 4 Months">Last 4 Months</option>
            <option value="Last 3 Months">Last 3 Months</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Download className="h-4 w-4" /> Download CSV (Demo)
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102A43] text-xs font-semibold"
          >
            <Printer className="h-4 w-4" /> Print Report
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Applications Logged" value={applications.length} icon={FileStack} accent="navy" />
        <StatCard
          title="Approved (Demo)"
          value={applications.filter((a) => a.status === 'Approved (Demo)').length}
          icon={CheckCircle2}
          accent="success"
        />
        <StatCard title="Deficiencies Tracked" value={deficiencies.length} icon={AlertOctagon} accent="danger" />
        <StatCard title="Documents in Vault" value={documents.length} icon={FolderCheck} accent="royal" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Approval Status Distribution */}
        <div className="lg:col-span-5 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#102A43] mb-4">
            Approval Status Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={approvalDist}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {approvalDist.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Application Trends */}
        <div className="lg:col-span-7 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#102A43] mb-4">
            Monthly Application Trends ({dateRange})
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  name="Submitted"
                  stroke="#2563EB"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  name="Approved (Demo)"
                  stroke="#16A34A"
                  fill="#DCFCE7"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Deficiency Statistics */}
        <div className="lg:col-span-6 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#102A43] mb-4">
            Deficiency Resolution Statistics
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deficiencyStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Deficiencies" fill="#DC2626" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Document Verification Statistics */}
        <div className="lg:col-span-6 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#102A43] mb-4">
            Document Verification Statistics (Simulated)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={documentStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Documents" fill="#102A43" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
