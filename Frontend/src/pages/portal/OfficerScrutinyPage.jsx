import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  RefreshCw,
  Search,
  Eye,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileText,
  Save,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import DocumentPreviewModal from '../../components/common/DocumentPreviewModal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { DOCUMENT_CATEGORIES } from '../../data/mockData';

export default function OfficerScrutinyPage({ defaultTab = 'scrutiny' }) {
  const { currentUser } = useAuth();
  const {
    applications,
    institutions,
    documents,
    deficiencies,
    getDocumentPreviewUrl,
    updateDocumentStatus,
    updateScrutinyChecklist,
    addDeficiencyFromScrutiny,
    requestCorrectionFromScrutiny,
    markApplicationReviewed,
    resolveDeficiencyInReScrutiny,
    reopenDeficiencyInReScrutiny,
  } = useAppData();
  const { showToast } = useToast();

  const [tab, setTab] = useState(defaultTab);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedAppId, setSelectedAppId] = useState(null);

  const [localChecklist, setLocalChecklist] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);

  const [defModalOpen, setDefModalOpen] = useState(false);
  const [defForm, setDefForm] = useState({
    title: '',
    category: DOCUMENT_CATEGORIES[0],
    description: '',
    deadline: '2026-12-22',
  });
  const [reScrutinyNote, setReScrutinyNote] = useState('');

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  const queueApps = useMemo(() => {
    return applications.filter((a) => {
      if (a.status === 'Draft') return false;
      if (tab === 're-scrutiny') {
        const hasResubmittedDef = deficiencies.some(
          (d) => d.applicationId === a.id && d.status === 'Resubmitted'
        );
        if (a.status !== 'Resubmitted' && !hasResubmittedDef) return false;
      }
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.referenceNumber.toLowerCase().includes(q) ||
          a.institutionName.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, deficiencies, tab, statusFilter, search]);

  const selectedApp = useMemo(() => {
    if (!queueApps.length) return null;
    return queueApps.find((a) => a.id === selectedAppId) || queueApps[0];
  }, [queueApps, selectedAppId]);

  useEffect(() => {
    if (selectedApp) {
      setLocalChecklist(selectedApp.checklist || []);
      setRemarks(selectedApp.officerRemarks || '');
    }
  }, [selectedApp]);

  const selectedInstitution = useMemo(() => {
    if (!selectedApp) return null;
    return institutions.find((i) => i.id === selectedApp.institutionId) || null;
  }, [institutions, selectedApp]);

  const linkedDocs = useMemo(() => {
    if (!selectedApp) return [];
    return documents.filter(
      (d) =>
        (selectedApp.linkedDocumentIds || []).includes(d.id) ||
        d.applicationRef === selectedApp.referenceNumber
    );
  }, [documents, selectedApp]);

  const appDeficiencies = useMemo(() => {
    if (!selectedApp) return [];
    return deficiencies.filter((d) => d.applicationId === selectedApp.id);
  }, [deficiencies, selectedApp]);

  const handleChecklistChange = (chkId, status) => {
    setLocalChecklist((prev) =>
      prev.map((item) => (item.id === chkId ? { ...item, status } : item))
    );
  };

  const handleSaveScrutinyProgress = () => {
    if (!selectedApp) return;
    updateScrutinyChecklist(selectedApp.id, localChecklist, remarks);
    showToast(`Saved checklist & remarks for ${selectedApp.referenceNumber}.`, 'success');
  };

  const handleAddDeficiency = (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    if (!defForm.title.trim() || !defForm.description.trim()) {
      showToast('Enter deficiency title and description.', 'error');
      return;
    }
    addDeficiencyFromScrutiny(selectedApp.id, {
      ...defForm,
      officerName: `${currentUser?.fullName || 'Verification Officer'} (Demo)`,
    });
    setDefModalOpen(false);
    setDefForm({
      title: '',
      category: DOCUMENT_CATEGORIES[0],
      description: '',
      deadline: '2026-12-22',
    });
    showToast(`Deficiency raised on ${selectedApp.referenceNumber}.`, 'warning');
  };

  const handleRequestCorrection = () => {
    if (!selectedApp) return;
    requestCorrectionFromScrutiny(selectedApp.id, remarks);
    showToast(`Correction request sent to institution for ${selectedApp.referenceNumber}.`, 'info');
  };

  const handleMarkReviewed = () => {
    if (!selectedApp) return;
    updateScrutinyChecklist(selectedApp.id, localChecklist, remarks);
    markApplicationReviewed(selectedApp.id, remarks);
    showToast(`${selectedApp.referenceNumber} marked as Reviewed (Demo).`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">
            Scrutiny &amp; Re-Scrutiny Workbench (Simulated)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Verification Officer demo workspace — inspect dossiers, verify documents, raise deficiencies, and process re-scrutiny responses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('scrutiny');
              setSelectedAppId(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              tab === 'scrutiny'
                ? 'bg-[#102A43] text-white border-[#102A43]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" /> Initial Scrutiny Queue
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('re-scrutiny');
              setSelectedAppId(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              tab === 're-scrutiny'
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <RefreshCw className="h-4 w-4" /> Re-Scrutiny Queue
          </button>
        </div>
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Application List */}
        <div className="lg:col-span-4 sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref or institution..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All Queue Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Scrutiny">Under Scrutiny</option>
            <option value="Deficiency Raised">Deficiency Raised</option>
            <option value="Resubmitted">Resubmitted</option>
            <option value="Reviewed (Demo)">Reviewed (Demo)</option>
            <option value="Approved (Demo)">Approved (Demo)</option>
          </select>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {queueApps.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No applications in this queue view.
              </p>
            ) : (
              queueApps.map((app) => {
                const active = selectedApp?.id === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]/30'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#102A43]">
                        {app.referenceNumber}
                      </span>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs font-semibold text-[#334155] mt-1.5 line-clamp-1">
                      {app.institutionName}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {app.type} • AY {app.academicYear}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Detailed Scrutiny Panel */}
        <div className="lg:col-span-8 space-y-5">
          {!selectedApp ? (
            <EmptyState
              title="Select an application to review"
              description="Choose an application from the left queue to inspect institutional details, uploaded files, and compliance items."
            />
          ) : (
            <>
              {/* Application Header + Actions */}
              <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#102A43]">
                        {selectedApp.referenceNumber}
                      </span>
                      <StatusBadge status={selectedApp.status} />
                    </div>
                    <h3 className="text-lg font-bold text-[#102A43] mt-1">
                      {selectedApp.institutionName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedApp.type} • Submitted: {selectedApp.submittedDate || 'N/A'} • Academic Year{' '}
                      {selectedApp.academicYear}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDefModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-[#DC2626] border border-red-200 hover:bg-red-100 text-xs font-semibold"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> Add Deficiency
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestCorrection}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 text-[#D97706] border border-amber-200 hover:bg-amber-100 text-xs font-semibold"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" /> Request Correction
                    </button>
                    <button
                      type="button"
                      onClick={handleMarkReviewed}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Reviewed (Demo)
                    </button>
                  </div>
                </div>

                {/* Institution & Application Snapshot */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                    <p className="font-semibold text-[#102A43] flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-[#2563EB]" /> Institution Information
                    </p>
                    <p>
                      <span className="text-slate-500">Permanent ID:</span>{' '}
                      <span className="font-mono font-semibold">
                        {selectedInstitution?.aictePermanentId || selectedApp.institutionDetails?.aictePermanentId}
                      </span>
                    </p>
                    <p>
                      <span className="text-slate-500">Type:</span>{' '}
                      {selectedInstitution?.type || selectedApp.institutionDetails?.institutionType}
                    </p>
                    <p>
                      <span className="text-slate-500">Head:</span>{' '}
                      {selectedInstitution?.headOfInstitution || selectedApp.institutionDetails?.headOfInstitution}
                    </p>
                    <p>
                      <span className="text-slate-500">Location:</span>{' '}
                      {selectedInstitution?.district}, {selectedInstitution?.state}
                    </p>
                  </div>

                  <div className="bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                    <p className="font-semibold text-[#102A43]">Programme, Faculty &amp; Campus</p>
                    <p>
                      <span className="text-slate-500">Programmes:</span>{' '}
                      {(selectedApp.programmeDetails || []).map((p) => `${p.programme} (${p.proposedIntake})`).join(', ')}
                    </p>
                    <p>
                      <span className="text-slate-500">Faculty:</span> {selectedApp.facultyInfo?.totalFaculty} Total (
                      {selectedApp.facultyInfo?.phdFaculty} PhD) • Ratio {selectedApp.facultyInfo?.studentFacultyRatio}
                    </p>
                    <p>
                      <span className="text-slate-500">Built-up / Land:</span>{' '}
                      {selectedApp.infrastructureDetails?.builtUpAreaSqm} Sq.m •{' '}
                      {selectedApp.infrastructureDetails?.totalLandAcres} Acres
                    </p>
                    <p>
                      <span className="text-slate-500">Fire NOC Expiry:</span>{' '}
                      <span className="font-mono">{selectedApp.infrastructureDetails?.fireNocValidTill}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Re-Scrutiny Section (Deficiency Corrections & Decisions) */}
              {appDeficiencies.length > 0 && (
                <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h4 className="text-sm font-bold text-[#102A43] flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-[#2563EB]" /> Re-Scrutiny &amp; Deficiency Resolution
                    </h4>
                    <span className="text-xs text-slate-500">{appDeficiencies.length} item(s)</span>
                  </div>

                  <div className="space-y-3">
                    {appDeficiencies.map((def) => (
                      <div
                        key={def.id}
                        className="border border-slate-200 rounded-xl p-4 bg-[#F5F7FA] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs sm:text-sm font-semibold text-[#102A43]">{def.title}</p>
                          <StatusBadge status={def.status} />
                        </div>
                        <p className="text-xs text-slate-600">{def.description}</p>
                        {def.responseNotes && (
                          <div className="bg-white border border-blue-200 rounded-lg p-3 text-xs space-y-1">
                            <p className="font-semibold text-[#2563EB]">Institution Correction Response:</p>
                            <p className="text-[#334155]">{def.responseNotes}</p>
                            {def.correctedDocName && (
                              <p className="font-mono text-[11px] text-slate-500">
                                Attached Corrected File: {def.correctedDocName}
                              </p>
                            )}
                          </div>
                        )}
                        {def.status !== 'Resolved (Demo)' && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={reScrutinyNote}
                              onChange={(e) => setReScrutinyNote(e.target.value)}
                              placeholder="Optional re-scrutiny remark..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                resolveDeficiencyInReScrutiny(def.id, reScrutinyNote);
                                setReScrutinyNote('');
                                showToast('Deficiency marked Resolved (Demo).', 'success');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              Mark Resolved (Demo)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                reopenDeficiencyInReScrutiny(def.id, reScrutinyNote);
                                setReScrutinyNote('');
                                showToast('Deficiency reopened for additional clarification.', 'warning');
                              }}
                              className="px-3 py-1.5 rounded-lg border border-red-300 bg-white text-[#DC2626] text-xs font-semibold hover:bg-red-50"
                            >
                              Re-open
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Uploaded Document Preview & Simulated Doc Verification */}
              <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h4 className="text-sm font-bold text-[#102A43]">
                    Attached Documents ({linkedDocs.length})
                  </h4>
                  <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#2563EB]" /> Simulated verification actions
                  </span>
                </div>

                {linkedDocs.length === 0 ? (
                  <p className="text-xs text-slate-500">No documents linked to this reference.</p>
                ) : (
                  <div className="space-y-2">
                    {linkedDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 text-[#2563EB] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#102A43] truncate">{doc.title}</p>
                            <p className="text-[11px] text-slate-500 font-mono truncate">
                              {doc.fileName} • {doc.category}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <StatusBadge status={doc.status} />
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-xs font-medium hover:bg-white"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateDocumentStatus(doc.id, 'Verified (Demo)', 'Verified during demo officer scrutiny.');
                              showToast(`${doc.fileName} marked Verified (Demo).`, 'success');
                            }}
                            className="px-2 py-1 rounded bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[11px] font-semibold hover:bg-emerald-100"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateDocumentStatus(doc.id, 'Rejected (Demo)', 'Flagged during demo scrutiny.');
                              showToast(`${doc.fileName} marked Rejected (Demo).`, 'warning');
                            }}
                            className="px-2 py-1 rounded bg-red-50 text-[#DC2626] border border-red-200 text-[11px] font-semibold hover:bg-red-100"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Compliance Checklist + Observations & Remarks */}
              <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h4 className="text-sm font-bold text-[#102A43]">Compliance Checklist</h4>
                  <button
                    type="button"
                    onClick={handleSaveScrutinyProgress}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-[#1E3A5F]"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Observations
                  </button>
                </div>

                <div className="space-y-2">
                  {localChecklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-[#F5F7FA] border border-slate-200 text-xs"
                    >
                      <span className="font-medium text-[#102A43]">{item.label}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {['Pass', 'Pending', 'Deficiency'].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleChecklistChange(item.id, opt)}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                              item.status === opt
                                ? opt === 'Pass'
                                  ? 'bg-[#16A34A] text-white border-[#16A34A]'
                                  : opt === 'Deficiency'
                                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                  : 'bg-[#F59E0B] text-white border-[#F59E0B]'
                                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                    Officer Observations &amp; Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Record compliance observations, verification notes, or conditions..."
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Deficiency Modal */}
      <Modal
        open={defModalOpen}
        onClose={() => setDefModalOpen(false)}
        title="Raise New Deficiency (Demo)"
        subtitle={`Application: ${selectedApp?.referenceNumber}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddDeficiency} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">
              Deficiency Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="text"
              value={defForm.title}
              onChange={(e) => setDefForm({ ...defForm, title: e.target.value })}
              placeholder="e.g., Expired Fire Safety NOC Annexure"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">Category</label>
              <select
                value={defForm.category}
                onChange={(e) => setDefForm({ ...defForm, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Submission Deadline
              </label>
              <input
                type="date"
                value={defForm.deadline}
                onChange={(e) => setDefForm({ ...defForm, deadline: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">
              Detailed Observation <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={3}
              value={defForm.description}
              onChange={(e) => setDefForm({ ...defForm, description: e.target.value })}
              placeholder="Specify missing documents or compliance gaps..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDefModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
            >
              Raise Deficiency
            </button>
          </div>
        </form>
      </Modal>

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        doc={previewDoc}
        previewUrl={previewDoc ? getDocumentPreviewUrl(previewDoc) : null}
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}
