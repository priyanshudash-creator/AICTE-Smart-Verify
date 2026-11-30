import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Search,
  Eye,
  Upload,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { DEFICIENCY_STATUSES, ROLES } from '../../data/mockData';

export default function DeficienciesPage() {
  const { currentUser } = useAuth();
  const {
    deficiencies,
    markDeficiencyUnderCorrection,
    submitDeficiencyResponse,
    addDocument,
    settings,
  } = useAppData();
  const { showToast } = useToast();

  const isInstAdmin = currentUser?.role === ROLES.INSTITUTION_ADMIN;
  const instId = currentUser?.institutionId || 'inst-1';

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedDef, setSelectedDef] = useState(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [correctedFile, setCorrectedFile] = useState(null);

  const pageSize = settings?.pageSize || 6;

  const filtered = useMemo(() => {
    return deficiencies.filter((d) => {
      if (isInstAdmin && d.institutionId !== instId) return false;
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.applicationRef.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [deficiencies, isInstAdmin, instId, statusFilter, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openModal = (def) => {
    setSelectedDef(def);
    setResponseNotes(def.responseNotes || '');
    setCorrectedFile(null);
  };

  const handleSubmitCompliance = (e) => {
    e.preventDefault();
    if (!selectedDef) return;
    if (!responseNotes.trim()) {
      showToast('Please enter your compliance explanation before submitting.', 'error');
      return;
    }

    let docFileName = selectedDef.correctedDocName || '';
    if (correctedFile) {
      docFileName = correctedFile.name;
      addDocument(
        {
          title: `Correction: ${selectedDef.title.slice(0, 42)}`,
          fileName: correctedFile.name,
          fileType: correctedFile.type || 'application/pdf',
          fileSize: `${Math.max(1, Math.round(correctedFile.size / 1024))} KB`,
          category: selectedDef.category || 'Other Supporting Documents',
          institutionId: selectedDef.institutionId,
          applicationRef: selectedDef.applicationRef,
          issueDate: new Date().toISOString().slice(0, 10),
          expiryDate: '',
          status: 'Pending Review',
          isDraft: false,
          remarks: `Uploaded as deficiency correction for ${selectedDef.applicationRef}`,
        },
        correctedFile
      );
    }

    submitDeficiencyResponse(selectedDef.id, responseNotes.trim(), docFileName);
    showToast(
      `Response submitted for ${selectedDef.applicationRef}. Queued for Re-Scrutiny (Demo).`,
      'success'
    );
    setSelectedDef(null);
  };

  return (
    <div className="space-y-6">
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">Deficiency Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track scrutiny observations, upload corrected evidence, and submit responses for Re-Scrutiny.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...DEFICIENCY_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? 'bg-[#102A43] text-white border-[#102A43]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by application ref or deficiency title..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={AlertOctagon}
          title="No deficiencies found"
          description="No deficiency reports match your selected status or search filter."
        />
      ) : (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Application Ref</th>
                  <th className="px-5 py-3.5">Deficiency Title &amp; Description</th>
                  <th className="px-5 py-3.5">Raised / Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {paginated.map((def) => (
                  <tr key={def.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43] align-top">
                      {def.applicationRef}
                    </td>
                    <td className="px-5 py-3.5 max-w-md">
                      <p className="font-semibold text-[#102A43] text-xs sm:text-sm">{def.title}</p>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{def.description}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-600 align-top">
                      <div>Raised: {def.dateRaised}</div>
                      <div className="text-[#DC2626] font-semibold">Due: {def.deadline}</div>
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <StatusBadge status={def.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(def)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {def.status === 'Open' || def.status === 'Under Correction'
                            ? 'Respond / View'
                            : 'Details'}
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

      {/* Detail & Response Modal */}
      <Modal
        open={Boolean(selectedDef)}
        onClose={() => setSelectedDef(null)}
        title={selectedDef?.title}
        subtitle={`Application Ref: ${selectedDef?.applicationRef} • Deadline: ${selectedDef?.deadline}`}
        maxWidth="max-w-2xl"
      >
        {selectedDef && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Current Status:</span>
                <StatusBadge status={selectedDef.status} />
              </div>
              <span className="text-slate-500">Raised By: {selectedDef.raisedBy}</span>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Deficiency Description
              </p>
              <p className="text-sm text-[#334155] leading-relaxed bg-red-50/40 border border-red-100 rounded-lg p-3.5">
                {selectedDef.description}
              </p>
            </div>

            {/* Correction History Timeline */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Status Tracking Timeline
              </p>
              <div className="space-y-2">
                {(selectedDef.history || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-mono text-slate-500">{item.date}</span> •{' '}
                      <strong className="text-[#102A43]">{item.actor}:</strong> {item.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Response Form for Institution Admin */}
            {isInstAdmin && selectedDef.status !== 'Resolved (Demo)' && (
              <form onSubmit={handleSubmitCompliance} className="space-y-3.5 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#102A43]">Submit Correction Response</h4>
                  {selectedDef.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => {
                        markDeficiencyUnderCorrection(selectedDef.id);
                        setSelectedDef((prev) => ({ ...prev, status: 'Under Correction' }));
                        showToast('Marked as Under Correction.', 'info');
                      }}
                      className="text-xs font-semibold text-[#D97706] hover:underline"
                    >
                      Mark Under Correction
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Compliance Remarks <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={responseNotes}
                    onChange={(e) => setResponseNotes(e.target.value)}
                    placeholder="Explain the corrective action taken and list updated documents..."
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Upload Corrected Document (PDF, JPG, PNG)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setCorrectedFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-[#102A43] file:font-semibold hover:file:bg-slate-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDef(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <Upload className="h-3.5 w-3.5" /> Submit Response for Re-Scrutiny
                  </button>
                </div>
              </form>
            )}

            {selectedDef.status === 'Resolved (Demo)' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>
                  Marked <strong>Resolved (Demo)</strong>. Corrected document:{' '}
                  <span className="font-mono">{selectedDef.correctedDocName || 'Verified'}</span>
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
