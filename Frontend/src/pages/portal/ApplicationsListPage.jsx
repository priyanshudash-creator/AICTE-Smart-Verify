import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FilePlus2,
  Search,
  Eye,
  Edit3,
  Trash2,
  Printer,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_TYPES } from '../../data/mockData';

export default function ApplicationsListPage() {
  const { currentUser } = useAuth();
  const { applications, deleteApplication, settings } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const instId = currentUser?.institutionId || 'inst-1';
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [previewApp, setPreviewApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = settings?.pageSize || 6;

  const myApps = useMemo(() => {
    return applications.filter((a) => {
      if (a.institutionId !== instId) return false;
      if (typeFilter !== 'All' && a.type !== typeFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.referenceNumber.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q) ||
          (a.academicYear || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, instId, typeFilter, statusFilter, search]);

  const paginated = myApps.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteApplication(deleteTarget.id);
    showToast(`Draft ${deleteTarget.referenceNumber} removed.`, 'info');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">My Applications</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track drafts, submitted applications, scrutiny progress, and demo approvals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/institution/applications/new')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
        >
          <FilePlus2 className="h-4 w-4" /> New Application
        </button>
      </div>

      {/* Filters */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by reference no. or type..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All Application Types</option>
            {APPLICATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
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
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Scrutiny">Under Scrutiny</option>
            <option value="Deficiency Raised">Deficiency Raised</option>
            <option value="Resubmitted">Resubmitted</option>
            <option value="Reviewed (Demo)">Reviewed (Demo)</option>
            <option value="Approved (Demo)">Approved (Demo)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {myApps.length === 0 ? (
        <EmptyState
          title="No applications match your filter"
          description="Create a new application draft or clear active search filters."
          action={
            <button
              type="button"
              onClick={() => navigate('/institution/applications/new')}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
            >
              Start New Application
            </button>
          }
        />
      ) : (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Reference No.</th>
                  <th className="px-5 py-3.5">Application Type</th>
                  <th className="px-5 py-3.5">Academic Year</th>
                  <th className="px-5 py-3.5">Updated</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {paginated.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43]">
                      {app.referenceNumber}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#334155]">{app.type}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{app.academicYear}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 font-mono">
                      {app.lastUpdated}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewApp(app)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#102A43]"
                          title="Preview Application"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {(app.status === 'Draft' || app.status === 'Deficiency Raised') && (
                          <button
                            type="button"
                            onClick={() => navigate(`/institution/applications/edit/${app.id}`)}
                            className="p-1.5 rounded-lg text-[#2563EB] hover:bg-blue-50"
                            title="Edit Application"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        )}
                        {app.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50"
                            title="Delete Draft"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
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
              totalItems={myApps.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewApp)}
        onClose={() => setPreviewApp(null)}
        title={`Application Dossier — ${previewApp?.referenceNumber}`}
        subtitle={`${previewApp?.type} • Academic Year ${previewApp?.academicYear} (Prototype Demo)`}
        maxWidth="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" /> Print Preview
            </button>
            <button
              type="button"
              onClick={() => setPreviewApp(null)}
              className="px-4 py-2 rounded-lg bg-[#102A43] text-white text-sm font-medium"
            >
              Close
            </button>
          </>
        }
      >
        {previewApp && (
          <div className="space-y-5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5">
              <div>
                <p className="text-xs text-slate-500">Current Application Status</p>
                <div className="mt-1">
                  <StatusBadge status={previewApp.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Submitted Date</p>
                <p className="font-mono font-semibold text-[#102A43]">
                  {previewApp.submittedDate || 'Draft (Not Submitted)'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border border-slate-200 rounded-lg p-4">
              <div>
                <p className="text-xs text-slate-500">Institution</p>
                <p className="font-semibold text-[#102A43]">
                  {previewApp.institutionDetails?.institutionName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">AICTE Permanent ID</p>
                <p className="font-mono font-semibold text-[#102A43]">
                  {previewApp.institutionDetails?.aictePermanentId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Faculty Count / PhD</p>
                <p className="font-medium text-[#334155]">
                  {previewApp.facultyInfo?.totalFaculty} Faculty ({previewApp.facultyInfo?.phdFaculty}{' '}
                  PhD) • Ratio {previewApp.facultyInfo?.studentFacultyRatio}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Campus Infrastructure</p>
                <p className="font-medium text-[#334155]">
                  {previewApp.infrastructureDetails?.totalLandAcres} Acres •{' '}
                  {previewApp.infrastructureDetails?.builtUpAreaSqm} Sq.m
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Programmes Included
              </p>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2">Programme</th>
                      <th className="px-3 py-2">Level</th>
                      <th className="px-3 py-2">Current</th>
                      <th className="px-3 py-2">Proposed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(previewApp.programmeDetails || []).map((p, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-medium text-[#102A43]">{p.programme}</td>
                        <td className="px-3 py-2">{p.level}</td>
                        <td className="px-3 py-2 font-mono">{p.currentIntake}</td>
                        <td className="px-3 py-2 font-mono font-semibold text-[#2563EB]">
                          {p.proposedIntake}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {previewApp.officerRemarks && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5">
                <p className="text-xs font-semibold text-amber-900">Scrutiny Remarks (Demo)</p>
                <p className="text-xs text-amber-800 mt-1">{previewApp.officerRemarks}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Draft Application"
        message={`Are you sure you want to delete draft ${deleteTarget?.referenceNumber}? This cannot be undone.`}
        confirmLabel="Delete Draft"
      />
    </div>
  );
}
