import React, { useMemo, useRef, useState } from 'react';
import {
  UploadCloud,
  Search,
  Eye,
  RefreshCw,
  Download,
  Trash2,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import DocumentPreviewModal, {
  triggerSampleDocumentDownload,
} from '../../components/common/DocumentPreviewModal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { DOCUMENT_CATEGORIES, DOCUMENT_STATUSES } from '../../data/mockData';

export default function DocumentsPage() {
  const { currentUser } = useAuth();
  const {
    documents,
    applications,
    addDocument,
    replaceDocument,
    deleteDocument,
    getDocumentPreviewUrl,
    settings,
  } = useAppData();
  const { showToast } = useToast();

  const instId = currentUser?.institutionId || 'inst-1';
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: DOCUMENT_CATEGORIES[0],
    applicationRef: '',
    issueDate: new Date().toISOString().slice(0, 10),
    expiryDate: '',
    isDraft: false,
  });

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [previewDoc, setPreviewDoc] = useState(null);
  const [replaceTarget, setReplaceTarget] = useState(null);
  const [replaceFile, setReplaceFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = settings?.pageSize || 6;

  const isOfficerOrOfficial = currentUser?.role !== 'Institution Administrator';

  const visibleDocs = useMemo(() => {
    return documents.filter((d) => {
      if (!isOfficerOrOfficial && d.institutionId !== instId) return false;
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q) ||
          (d.applicationRef || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [documents, isOfficerOrOfficial, instId, categoryFilter, statusFilter, search]);

  const paginated = visibleDocs.slice((page - 1) * pageSize, page * pageSize);

  const handlePickedFile = (file) => {
    if (!file) return;
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type) && !/\.(pdf|jpe?g|png)$/i.test(file.name)) {
      showToast('Only PDF, JPG, and PNG files are supported in this prototype.', 'error');
      return;
    }
    setSelectedFile(file);
    if (!uploadForm.title.trim()) {
      setUploadForm((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
      }));
    }
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Please select or drag-and-drop a PDF, JPG, or PNG file first.', 'warning');
      return;
    }
    if (!uploadForm.title.trim()) {
      showToast('Please enter a document title.', 'warning');
      return;
    }

    const sizeStr =
      selectedFile.size > 1024 * 1024
        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`;

    const finishCreate = (dataUrl = null) => {
      addDocument(
        {
          title: uploadForm.title.trim(),
          fileName: selectedFile.name,
          fileType: selectedFile.type || 'application/pdf',
          fileSize: sizeStr,
          category: uploadForm.category,
          institutionId: instId,
          applicationRef: uploadForm.applicationRef || 'General Vault',
          issueDate: uploadForm.issueDate,
          expiryDate: uploadForm.expiryDate,
          status: uploadForm.isDraft ? 'Uploaded' : 'Pending Review',
          isDraft: uploadForm.isDraft,
          previewUrl: dataUrl,
          remarks: 'Uploaded via browser-side File API (Prototype Demo).',
        },
        selectedFile
      );

      setSelectedFile(null);
      setUploadForm((prev) => ({ ...prev, title: '', expiryDate: '', isDraft: false }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      showToast('Document uploaded locally and ready for preview.', 'success');
    };

    if (selectedFile.size <= 320 * 1024) {
      const reader = new FileReader();
      reader.onload = () => finishCreate(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      finishCreate(null);
    }
  };

  const handleReplaceConfirm = () => {
    if (!replaceTarget || !replaceFile) {
      showToast('Select a replacement PDF, JPG, or PNG file.', 'warning');
      return;
    }
    const sizeStr =
      replaceFile.size > 1024 * 1024
        ? `${(replaceFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(replaceFile.size / 1024))} KB`;

    const applyReplace = (dataUrl = null) => {
      replaceDocument(
        replaceTarget.id,
        {
          fileName: replaceFile.name,
          fileType: replaceFile.type || replaceTarget.fileType,
          fileSize: sizeStr,
          previewUrl: dataUrl,
          remarks: 'Replaced document file in browser demo vault.',
        },
        replaceFile
      );
      setReplaceTarget(null);
      setReplaceFile(null);
      showToast('Document replaced and queued as Pending Review.', 'success');
    };

    if (replaceFile.size <= 320 * 1024) {
      const reader = new FileReader();
      reader.onload = () => applyReplace(reader.result);
      reader.readAsDataURL(replaceFile);
    } else {
      applyReplace(null);
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteDocument(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Prototype Simulation Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-blue-900">
        <ShieldAlert className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <span>
          <strong>Browser-Side Document Handling:</strong> Files are processed locally in your browser for preview and demonstration. All verification statuses (<em>Verified (Demo)</em>, <em>Rejected (Demo)</em>) are simulated.
        </span>
      </div>

      {/* Upload Section (for Institution Admin) */}
      {!isOfficerOrOfficial && (
        <form
          onSubmit={handleUploadSubmit}
          className="sv-card bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#102A43]">Upload New Document</h2>
              <p className="text-xs text-slate-500">Supports PDF, JPG, and PNG formats</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Drag & Drop Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files?.[0]) handlePickedFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`lg:col-span-5 border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-[#2563EB] bg-blue-50'
                  : 'border-slate-300 bg-[#F5F7FA] hover:border-[#2563EB]'
              }`}
            >
              <UploadCloud className="h-9 w-9 text-[#2563EB] mb-2" />
              <p className="text-sm font-semibold text-[#102A43]">
                {selectedFile ? selectedFile.name : 'Drag & drop file here or click to browse'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {selectedFile
                  ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB • Ready to upload`
                  : 'Accepted: PDF, JPG, PNG'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handlePickedFile(e.target.files?.[0])}
              />
            </div>

            {/* Metadata Fields */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Document Title <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  placeholder="e.g., Renewed Fire Safety NOC 2026"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Document Category
                </label>
                <select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Linked Application (Optional)
                </label>
                <select
                  value={uploadForm.applicationRef}
                  onChange={(e) => setUploadForm({ ...uploadForm, applicationRef: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">General Institution Vault</option>
                  {applications
                    .filter((a) => a.institutionId === instId)
                    .map((a) => (
                      <option key={a.id} value={a.referenceNumber}>
                        {a.referenceNumber} ({a.type})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Issue Date</label>
                <input
                  type="date"
                  value={uploadForm.issueDate}
                  onChange={(e) => setUploadForm({ ...uploadForm, issueDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={uploadForm.expiryDate}
                  onChange={(e) => setUploadForm({ ...uploadForm, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.isDraft}
                    onChange={(e) => setUploadForm({ ...uploadForm, isDraft: e.target.checked })}
                    className="rounded border-slate-300 text-[#2563EB]"
                  />
                  Save as Draft Document (can be deleted before submission)
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  <UploadCloud className="h-4 w-4" /> Upload to Vault
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Search & Filters */}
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
            placeholder="Search document title, filename, or app ref..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All 8 Categories</option>
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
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
            {DOCUMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Table */}
      {visibleDocs.length === 0 ? (
        <EmptyState
          title="No documents found"
          description="Try clearing filters or upload a sample PDF/image document above."
        />
      ) : (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Document</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Issue / Expiry</th>
                  <th className="px-5 py-3.5">Simulated Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {paginated.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <FileText className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                        <div>
                          <p className="font-semibold text-[#102A43] text-xs sm:text-sm">
                            {doc.title}
                            {doc.isDraft && (
                              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-300">
                                Draft
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {doc.fileName} • {doc.fileSize}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{doc.category}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-600">
                      <div>Iss: {doc.issueDate || '—'}</div>
                      <div>Exp: {doc.expiryDate || 'N/A'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={doc.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#102A43]"
                          title="Preview Document"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerSampleDocumentDownload(doc, getDocumentPreviewUrl(doc))}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#2563EB]"
                          title="Download Document"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {!isOfficerOrOfficial && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setReplaceTarget(doc);
                                setReplaceFile(null);
                              }}
                              className="p-1.5 rounded-lg text-[#2563EB] hover:bg-blue-50"
                              title="Replace Document"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </button>
                            {(doc.isDraft || doc.status === 'Uploaded') && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(doc)}
                                className="p-1.5 rounded-lg text-[#DC2626] hover:bg-red-50"
                                title="Delete Draft Document"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </>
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
              totalItems={visibleDocs.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <DocumentPreviewModal
        doc={previewDoc}
        previewUrl={previewDoc ? getDocumentPreviewUrl(previewDoc) : null}
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
      />

      {/* Replace Document Modal */}
      <Modal
        open={Boolean(replaceTarget)}
        onClose={() => setReplaceTarget(null)}
        title="Replace Document File"
        subtitle={replaceTarget?.title}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReplaceTarget(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReplaceConfirm}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
            >
              Replace File
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Select a new PDF, JPG, or PNG to replace <strong className="font-mono">{replaceTarget?.fileName}</strong>.
          </p>
          <input
            ref={replaceInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setReplaceFile(e.target.files?.[0] || null)}
            className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#102A43] file:text-white file:font-semibold hover:file:bg-[#1E3A5F]"
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Draft Document"
        message={`Remove "${deleteTarget?.title}" from the browser document vault?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
