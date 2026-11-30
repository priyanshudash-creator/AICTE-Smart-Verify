import React, { useMemo, useState } from 'react';
import { FileBadge2, Search, Eye, Download, Printer, ShieldAlert } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { ROLES } from '../../data/mockData';

function downloadSampleEoAReport(report) {
  const lines = [
    '====================================================================',
    '  AICTE SMARTVERIFY — DEMO / SAMPLE EXTENSION OF APPROVAL REPORT',
    '====================================================================',
    'NOTE: THIS IS A SIMULATED SAMPLE REPORT FROM A FRONTEND PROTOTYPE.',
    'NOT VALID FOR OFFICIAL OR STATUTORY USE.',
    '',
    `Institution Name     : ${report.institutionName}`,
    `AICTE Permanent ID   : ${report.aictePermanentId}`,
    `Application Ref No.  : ${report.applicationRef}`,
    `Academic Year        : ${report.academicYear}`,
    `Approval Status      : ${report.approvalStatus}`,
    `Report Date          : ${report.reportDate}`,
    `Total Approved Intake: ${report.totalApprovedIntake}`,
    '',
    'APPROVED PROGRAMMES (SAMPLE DATA):',
    ...report.programmes.map(
      (p, i) => `  ${i + 1}. ${p.name} [${p.level}] — Intake: ${p.intake}`
    ),
    '',
    `Summary Note: ${report.summaryNote}`,
  ].join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Sample_EoA_${report.applicationRef}_${report.academicYear}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function EoAReportsPage() {
  const { currentUser } = useAuth();
  const { eoaReports, settings } = useAppData();

  const isInstAdmin = currentUser?.role === ROLES.INSTITUTION_ADMIN;
  const instId = currentUser?.institutionId || 'inst-1';

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [viewReport, setViewReport] = useState(null);

  const pageSize = settings?.pageSize || 6;

  const filtered = useMemo(() => {
    return eoaReports.filter((r) => {
      if (isInstAdmin && r.institutionId !== instId) return false;
      if (yearFilter !== 'All' && r.academicYear !== yearFilter) return false;
      if (statusFilter !== 'All' && r.approvalStatus !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.institutionName.toLowerCase().includes(q) ||
          r.applicationRef.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [eoaReports, isInstAdmin, instId, yearFilter, statusFilter, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-blue-900">
        <ShieldAlert className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <span>
          <strong>Sample EoA Reports Only:</strong> All Extension of Approval letters below are clearly marked simulated demo outputs generated in browser state.
        </span>
      </div>

      {/* Filters */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by institution name or reference number..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All Academic Years</option>
            <option value="2026-27">2026-27</option>
            <option value="2025-26">2025-26</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All Approval Statuses</option>
            <option value="Approved (Demo)">Approved (Demo)</option>
            <option value="Pending Final Review (Demo)">Pending Final Review (Demo)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileBadge2}
          title="No sample EoA reports found"
          description="Try clearing search filters."
        />
      ) : (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Institution Name</th>
                  <th className="px-5 py-3.5">Application Reference</th>
                  <th className="px-5 py-3.5">Academic Year</th>
                  <th className="px-5 py-3.5">Approval Status</th>
                  <th className="px-5 py-3.5">Report Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginated.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-[#102A43]">{rep.institutionName}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#2563EB]">
                      {rep.applicationRef}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">{rep.academicYear}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={rep.approvalStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-600">
                      {rep.reportDate}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewReport(rep)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#102A43] hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadSampleEoAReport(rep)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700"
                        >
                          <Download className="h-3.5 w-3.5" /> Sample
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              currentPage={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Sample EoA Letter Viewer Modal */}
      <Modal
        open={Boolean(viewReport)}
        onClose={() => setViewReport(null)}
        title="Sample Extension of Approval (EoA) Report"
        subtitle="DEMO DOCUMENT — FOR PROTOTYPE ILLUSTRATION ONLY"
        maxWidth="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
            >
              <Printer className="h-4 w-4" /> Print
            </button>
            <button
              type="button"
              onClick={() => viewReport && downloadSampleEoAReport(viewReport)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
            >
              <Download className="h-4 w-4" /> Download Sample Report
            </button>
          </>
        }
      >
        {viewReport && (
          <div className="border-2 border-slate-300 rounded-xl p-6 bg-white space-y-5 relative overflow-hidden">
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center text-xs font-bold text-[#D97706] uppercase tracking-wider">
              SIMULATED DEMO REPORT — NOT AN OFFICIAL STATUTORY CERTIFICATE
            </div>

            <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-4 text-xs">
              <div>
                <p className="text-slate-500">Institution Name</p>
                <p className="text-sm font-bold text-[#102A43]">{viewReport.institutionName}</p>
                <p className="font-mono text-slate-500 mt-0.5">
                  Permanent ID: {viewReport.aictePermanentId}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-[#2563EB]">{viewReport.applicationRef}</p>
                <p className="text-slate-500 mt-0.5">Academic Year: {viewReport.academicYear}</p>
                <p className="text-slate-500">Issued (Demo): {viewReport.reportDate}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Approved Courses &amp; Intake (Sample)
              </p>
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2">Programme Name</th>
                    <th className="px-3 py-2">Level</th>
                    <th className="px-3 py-2 text-right">Approved Intake</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {viewReport.programmes.map((p, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-medium text-[#102A43]">{p.name}</td>
                      <td className="px-3 py-2">{p.level}</td>
                      <td className="px-3 py-2 text-right font-mono font-semibold">{p.intake}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
              <span className="text-slate-500">{viewReport.summaryNote}</span>
              <StatusBadge status={viewReport.approvalStatus} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
