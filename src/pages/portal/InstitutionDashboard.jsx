import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileStack,
  CheckCircle2,
  Clock,
  AlertOctagon,
  FolderCheck,
  FilePlus2,
  Upload,
  FileBadge2,
  ArrowRight,
  CalendarClock,
  Bell,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { UPCOMING_DEADLINES } from '../../data/mockData';

export default function InstitutionDashboard() {
  const { currentUser } = useAuth();
  const { applications, documents, notifications, deficiencies } = useAppData();
  const navigate = useNavigate();

  const instId = currentUser?.institutionId || 'inst-1';

  const myApps = useMemo(
    () => applications.filter((a) => a.institutionId === instId),
    [applications, instId]
  );

  const myDocs = useMemo(
    () => documents.filter((d) => d.institutionId === instId),
    [documents, instId]
  );

  const myDeficiencies = useMemo(
    () => deficiencies.filter((d) => d.institutionId === instId && d.status !== 'Resolved (Demo)'),
    [deficiencies, instId]
  );

  const stats = useMemo(() => {
    const total = myApps.length;
    const approved = myApps.filter((a) => a.status === 'Approved (Demo)').length;
    const deficient = myApps.filter((a) => a.status === 'Deficiency Raised').length;
    const pending = myApps.filter((a) =>
      ['Draft', 'Submitted', 'Under Scrutiny', 'Resubmitted', 'Reviewed (Demo)'].includes(a.status)
    ).length;
    return {
      total,
      approved,
      pending,
      deficient,
      totalDocs: myDocs.length,
    };
  }, [myApps, myDocs]);

  const chartData = useMemo(
    () => [
      { name: 'Approved', count: stats.approved, color: '#16A34A' },
      {
        name: 'Pending / Review',
        count: stats.pending,
        color: '#F59E0B',
      },
      { name: 'Deficiency', count: stats.deficient, color: '#DC2626' },
      {
        name: 'Docs Verified',
        count: myDocs.filter((d) => d.status === 'Verified (Demo)').length,
        color: '#2563EB',
      },
    ],
    [stats, myDocs]
  );

  return (
    <div className="space-y-6">
      {/* Header Welcome Strip */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Institution Administrator Workspace (Demo)
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#102A43] sv-text-primary mt-0.5">
            {currentUser?.institutionName || 'Vanguard Institute of Engineering & Technology (Sample)'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            AICTE Permanent ID: <span className="font-mono font-medium">{currentUser?.aicteId || 'SV-PID-10421'}</span> • Open Deficiencies:{' '}
            <span className="font-semibold text-[#DC2626]">{myDeficiencies.length}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/institution/applications/new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            <FilePlus2 className="h-4 w-4" /> New Application
          </button>
          <button
            type="button"
            onClick={() => navigate('/institution/documents')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Upload className="h-4 w-4" /> Upload Document
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Applications"
          value={stats.total}
          subtitle="All academic cycles"
          icon={FileStack}
          accent="navy"
          onClick={() => navigate('/institution/applications')}
        />
        <StatCard
          title="Approved (Demo)"
          value={stats.approved}
          subtitle="EoA & Grants"
          icon={CheckCircle2}
          accent="success"
          onClick={() => navigate('/institution/eoa-reports')}
        />
        <StatCard
          title="Pending Applications"
          value={stats.pending}
          subtitle="Drafts & In-Scrutiny"
          icon={Clock}
          accent="pending"
          onClick={() => navigate('/institution/applications')}
        />
        <StatCard
          title="With Deficiencies"
          value={stats.deficient}
          subtitle="Action required"
          icon={AlertOctagon}
          accent="danger"
          onClick={() => navigate('/institution/deficiencies')}
        />
        <StatCard
          title="Uploaded Documents"
          value={stats.totalDocs}
          subtitle="Across 8 categories"
          icon={FolderCheck}
          accent="royal"
          onClick={() => navigate('/institution/documents')}
        />
      </div>

      {/* Middle Row: Status Chart + Quick Actions & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart */}
        <div className="lg:col-span-7 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#102A43] sv-text-primary">
                Application &amp; Document Status Overview
              </h3>
              <p className="text-xs text-slate-500">Live count from browser prototype state</p>
            </div>
            <Link
              to="/institution/analytics"
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              Full Analytics <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#CBD5E1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={44}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Deadlines + Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-[#102A43] sv-text-primary flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#F59E0B]" /> Upcoming Deadlines
              </h3>
              <span className="text-[11px] text-slate-400">Sample Schedule</span>
            </div>
            <div className="space-y-2.5">
              {UPCOMING_DEADLINES.map((dl) => (
                <div
                  key={dl.id}
                  className="p-3 rounded-lg bg-[#F5F7FA] sv-card-muted border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#102A43] truncate">{dl.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Due: <span className="font-mono">{dl.dueDate}</span> ({dl.daysLeft} days left)
                    </p>
                  </div>
                  <StatusBadge status={dl.priority} />
                </div>
              ))}
            </div>
          </div>

          <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-[#102A43] sv-text-primary mb-3">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/institution/deficiencies')}
                className="p-3 rounded-lg border border-slate-200 hover:border-[#DC2626]/40 hover:bg-red-50/40 text-left transition-colors"
              >
                <AlertOctagon className="h-4 w-4 text-[#DC2626] mb-1.5" />
                <p className="text-xs font-semibold text-[#102A43]">Resolve Deficiencies</p>
              </button>
              <button
                type="button"
                onClick={() => navigate('/institution/eoa-reports')}
                className="p-3 rounded-lg border border-slate-200 hover:border-[#2563EB]/40 hover:bg-blue-50/40 text-left transition-colors"
              >
                <FileBadge2 className="h-4 w-4 text-[#2563EB] mb-1.5" />
                <p className="text-xs font-semibold text-[#102A43]">View EoA Reports</p>
              </button>
              <button
                type="button"
                onClick={() => navigate('/institution/profile')}
                className="p-3 rounded-lg border border-slate-200 hover:border-[#2563EB]/40 hover:bg-blue-50/40 text-left transition-colors"
              >
                <FolderCheck className="h-4 w-4 text-[#16A34A] mb-1.5" />
                <p className="text-xs font-semibold text-[#102A43]">Update Profile</p>
              </button>
              <button
                type="button"
                onClick={() => navigate('/institution/payments')}
                className="p-3 rounded-lg border border-slate-200 hover:border-[#2563EB]/40 hover:bg-blue-50/40 text-left transition-colors"
              >
                <Clock className="h-4 w-4 text-[#F59E0B] mb-1.5" />
                <p className="text-xs font-semibold text-[#102A43]">Fee Ledger (Demo)</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Applications Table + Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#102A43] sv-text-primary">
              Recent Applications
            </h3>
            <Link
              to="/institution/applications"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">Reference No.</th>
                  <th className="py-2.5 pr-4">Application Type</th>
                  <th className="py-2.5 pr-4">Year</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {myApps.slice(0, 5).map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#102A43]">
                      {app.referenceNumber}
                    </td>
                    <td className="py-3 pr-4 text-xs sm:text-sm text-[#334155]">{app.type}</td>
                    <td className="py-3 pr-4 text-xs text-slate-500">{app.academicYear}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          app.status === 'Draft'
                            ? navigate(`/institution/applications/edit/${app.id}`)
                            : navigate('/institution/applications')
                        }
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        {app.status === 'Draft' ? 'Continue Draft' : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#102A43] sv-text-primary flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2563EB]" /> Recent Alerts
            </h3>
            <Link
              to="/institution/notifications"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg border text-xs ${
                  n.read
                    ? 'border-slate-200 bg-white'
                    : 'border-blue-200 bg-blue-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#102A43] truncate">{n.title}</span>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#2563EB] shrink-0" />}
                </div>
                <p className="text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{n.timestamp}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
