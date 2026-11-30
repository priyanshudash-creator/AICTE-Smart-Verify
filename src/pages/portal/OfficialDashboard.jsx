import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileStack,
  SearchCheck,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Building2,
  UserCheck,
  XCircle,
  GitBranch,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { MONTHLY_TRENDS_DATA } from '../../data/mockData';

const PIE_COLORS = ['#16A34A', '#2563EB', '#F59E0B', '#DC2626', '#64748B'];

export default function OfficialDashboard({ defaultSection = 'overview' }) {
  const { registeredUsers, approveRegisteredUser, rejectRegisteredUser } = useAuth();
  const {
    institutions,
    applications,
    deficiencies,
    notifications,
    approveApplicationOfficial,
    updateInstitutionRegStatus,
    settings,
  } = useAppData();
  const { showToast } = useToast();

  const [section, setSection] = useState(defaultSection);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedApp, setSelectedApp] = useState(null);
  const [approvalNote, setApprovalNote] = useState('Approved in simulated Official Directorate review.');

  React.useEffect(() => {
    setSection(defaultSection);
  }, [defaultSection]);

  const pageSize = settings?.pageSize || 6;

  const stats = useMemo(() => {
    const total = applications.length;
    const underReview = applications.filter((a) =>
      ['Under Scrutiny', 'Reviewed (Demo)', 'Resubmitted'].includes(a.status)
    ).length;
    const approved = applications.filter((a) => a.status === 'Approved (Demo)').length;
    const pending = applications.filter((a) => ['Draft', 'Submitted'].includes(a.status)).length;
    const deficient = applications.filter((a) => a.status === 'Deficiency Raised').length;
    return { total, underReview, approved, pending, deficient };
  }, [applications]);

  const statusDistribution = useMemo(() => {
    return [
      { name: 'Approved (Demo)', value: stats.approved },
      { name: 'Under Review', value: stats.underReview },
      { name: 'Pending / Draft', value: stats.pending },
      { name: 'Deficiencies', value: stats.deficient },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const workflowStages = useMemo(() => {
    const counts = {
      Draft: applications.filter((a) => a.status === 'Draft').length,
      Submitted: applications.filter((a) => a.status === 'Submitted').length,
      'Under Scrutiny': applications.filter((a) => a.status === 'Under Scrutiny').length,
      'Deficiency / Re-Scrutiny': applications.filter((a) =>
        ['Deficiency Raised', 'Resubmitted'].includes(a.status)
      ).length,
      'Reviewed (Demo)': applications.filter((a) => a.status === 'Reviewed (Demo)').length,
      'Approved (Demo)': applications.filter((a) => a.status === 'Approved (Demo)').length,
    };
    return Object.entries(counts).map(([stage, count]) => ({ stage, count }));
  }, [applications]);

  const filteredApps = useMemo(() => {
    if (!search.trim()) return applications;
    const q = search.toLowerCase();
    return applications.filter(
      (a) =>
        a.referenceNumber.toLowerCase().includes(q) ||
        a.institutionName.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q)
    );
  }, [applications, search]);

  const paginatedApps = filteredApps.slice((page - 1) * pageSize, page * pageSize);

  const handleGrantDemoApproval = () => {
    if (!selectedApp) return;
    approveApplicationOfficial(selectedApp.id, approvalNote);
    showToast(
      `${selectedApp.referenceNumber} marked Approved (Demo) and EoA Report generated.`,
      'success'
    );
    setSelectedApp(null);
  };

  return (
    <div className="space-y-6">
      {/* Prototype Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
        <span>
          <strong>Prototype Oversight Interface:</strong> This dashboard simulates an official review view using sample institutions and browser state. It is <strong>not</strong> an actual AICTE official portal or integration.
        </span>
      </div>

      {/* Section Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview & Charts' },
          { id: 'institutions', label: `Institution Management (${institutions.length})` },
          { id: 'applications', label: `Application Monitoring (${applications.length})` },
          { id: 'workflow', label: 'Verification Workflow' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              section === tab.id
                ? 'bg-[#102A43] text-white border-[#102A43]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 5 Statistics KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Applications" value={stats.total} icon={FileStack} accent="navy" />
        <StatCard title="Under Review" value={stats.underReview} icon={SearchCheck} accent="royal" />
        <StatCard title="Approved (Demo)" value={stats.approved} icon={CheckCircle2} accent="success" />
        <StatCard title="Pending Applications" value={stats.pending} icon={Clock} accent="pending" />
        <StatCard title="With Deficiencies" value={stats.deficient} icon={AlertOctagon} accent="danger" />
      </div>

      {/* OVERVIEW SECTION */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-semibold text-[#102A43] mb-1">
                Application Status Distribution
              </h3>
              <p className="text-xs text-slate-500 mb-3">Live prototype snapshot</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={86}
                      paddingAngle={3}
                    >
                      {statusDistribution.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                {statusDistribution.map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="text-slate-600 truncate">
                      {item.name}: <strong>{item.value}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-[#102A43]">
                    Monthly Application &amp; Approval Trend (Sample)
                  </h3>
                  <p className="text-xs text-slate-500">Submitted vs Approved (Demo) across cycles</p>
                </div>
                <Link
                  to="/official/analytics"
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Detailed Analytics <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_TRENDS_DATA} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="submitted" name="Submitted" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="approved" name="Approved (Demo)" fill="#16A34A" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="deficiencies" name="Deficiencies" fill="#DC2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Deficiency Monitoring */}
            <div className="lg:col-span-7 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-[#102A43]">Deficiency Monitoring</h3>
                <Link
                  to="/official/deficiencies"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  All Deficiencies →
                </Link>
              </div>
              <div className="space-y-2.5">
                {deficiencies.slice(0, 4).map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-lg bg-[#F5F7FA] border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#102A43] truncate">{d.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        <span className="font-mono">{d.applicationRef}</span> • {d.institutionName}
                      </p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="lg:col-span-5 sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-semibold text-[#102A43] mb-3">Recent Activity</h3>
              <div className="space-y-3">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="border-l-2 border-[#2563EB] pl-3 py-0.5 text-xs">
                    <p className="font-semibold text-[#102A43]">{n.title}</p>
                    <p className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{n.timestamp}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INSTITUTION MANAGEMENT SECTION */}
      {section === 'institutions' && (
        <div className="space-y-6">
          {/* Pending Newly Signed-Up Users */}
          {registeredUsers.length > 0 && (
            <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-[#102A43]">
                Prototype Signup Registrations ({registeredUsers.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Applicant</th>
                      <th className="px-4 py-2.5">Institution</th>
                      <th className="px-4 py-2.5">Role</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 text-right">Simulated Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {registeredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#102A43]">{u.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">{u.institutionName}</td>
                        <td className="px-4 py-3 text-xs">{u.role}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={u.accountStatus} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.accountStatus === 'Pending Approval (Demo)' && (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  approveRegisteredUser(u.id);
                                  showToast(`${u.fullName} approved for demo login.`, 'success');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#16A34A] text-white text-xs font-semibold"
                              >
                                <UserCheck className="h-3.5 w-3.5" /> Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  rejectRegisteredUser(u.id);
                                  showToast(`${u.fullName} marked rejected.`, 'warning');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 text-[#DC2626] border border-red-200 text-xs font-semibold"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sample Institutions Directory */}
          <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#102A43] flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#2563EB]" /> Sample Institutions Directory
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                    <th className="px-5 py-3">Institution Name &amp; ID</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Approved Intake</th>
                    <th className="px-5 py-3">Compliance</th>
                    <th className="px-5 py-3">Registration</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {institutions.map((inst) => (
                    <tr key={inst.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#102A43] text-xs sm:text-sm">{inst.name}</p>
                        <p className="text-[11px] font-mono text-slate-500">{inst.aictePermanentId}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {inst.district}, {inst.state}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-xs tabular-nums">
                        {inst.approvedIntake}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={inst.complianceStatus} />
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={inst.registrationStatus} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {inst.registrationStatus !== 'Active (Demo)' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateInstitutionRegStatus(inst.id, 'Active (Demo)');
                              showToast(`${inst.name} activated (Demo).`, 'success');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700"
                          >
                            Activate (Demo)
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATION MONITORING SECTION */}
      {section === 'applications' && (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[#102A43]">Application Monitoring Queue</h3>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search reference or institution..."
              className="px-3.5 py-2 text-xs rounded-lg border border-slate-300 w-full sm:w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Institution</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Official Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43]">
                      {app.referenceNumber}
                    </td>
                    <td className="px-5 py-3.5 text-xs sm:text-sm text-[#334155]">
                      {app.institutionName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{app.type}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-xs font-semibold"
                      >
                        Inspect / Decide
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              currentPage={page}
              totalItems={filteredApps.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* VERIFICATION WORKFLOW OVERVIEW */}
      {section === 'workflow' && (
        <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-[#2563EB]" />
            <h3 className="text-base font-bold text-[#102A43]">
              Verification Workflow Pipeline Overview (Simulated)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {workflowStages.map((w, i) => (
              <div
                key={w.stage}
                className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 flex flex-col justify-between"
              >
                <span className="text-[10px] font-mono font-bold text-[#2563EB]">STAGE {i + 1}</span>
                <p className="text-xs font-semibold text-[#102A43] mt-1">{w.stage}</p>
                <p className="text-2xl font-bold text-[#102A43] mt-3 tabular-nums">{w.count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Official Decision Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={`Official Review — ${selectedApp?.referenceNumber}`}
        subtitle={`${selectedApp?.institutionName} • ${selectedApp?.type}`}
        maxWidth="max-w-xl"
      >
        {selectedApp && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between bg-[#F5F7FA] border border-slate-200 rounded-lg p-3">
              <span className="text-slate-600">Current Stage:</span>
              <StatusBadge status={selectedApp.status} />
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              <p>
                <strong className="text-[#102A43]">Officer Scrutiny Remarks:</strong>{' '}
                {selectedApp.officerRemarks || 'No scrutiny remarks logged yet.'}
              </p>
              <p>
                <strong className="text-[#102A43]">Programmes:</strong>{' '}
                {(selectedApp.programmeDetails || []).map((p) => `${p.programme} (${p.proposedIntake})`).join(', ')}
              </p>
            </div>

            {selectedApp.status !== 'Approved (Demo)' && selectedApp.status !== 'Draft' && (
              <div className="space-y-3 border-t border-slate-200 pt-3">
                <label className="block text-xs font-semibold text-[#102A43]">
                  Simulated Approval / EoA Note
                </label>
                <textarea
                  rows={2}
                  value={approvalNote}
                  onChange={(e) => setApprovalNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <button
                  type="button"
                  onClick={handleGrantDemoApproval}
                  className="w-full py-2.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Approve (Demo) &amp; Generate Sample EoA Report
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
