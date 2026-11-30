import React from 'react';
import { Download, FileText, Image as ImageIcon, ShieldAlert } from 'lucide-react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';

export function triggerSampleDocumentDownload(doc, previewUrl) {
  if (previewUrl) {
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = doc.fileName || `${doc.title}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  const content = [
    'AICTE SMARTVERIFY — FRONTEND PROTOTYPE SAMPLE DOCUMENT',
    '======================================================',
    `Document Title : ${doc.title}`,
    `File Name      : ${doc.fileName}`,
    `Category       : ${doc.category}`,
    `Application Ref: ${doc.applicationRef || 'General Vault'}`,
    `Issue Date     : ${doc.issueDate || 'N/A'}`,
    `Expiry Date    : ${doc.expiryDate || 'N/A'}`,
    `Status         : ${doc.status} (Simulated)`,
    `Remarks        : ${doc.remarks || 'Sample demo file generated in browser.'}`,
    '',
    'DISCLAIMER: This is a simulated prototype artifact for UI demonstration only.',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(doc.fileName || 'sample-document').replace(/\.[^/.]+$/, '')}_sample_summary.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function DocumentPreviewModal({ doc, previewUrl, open, onClose }) {
  if (!doc) return null;

  const isImage =
    doc.fileType?.startsWith('image/') ||
    /\.(jpg|jpeg|png)$/i.test(doc.fileName || '');
  const isPdf = doc.fileType === 'application/pdf' || /\.pdf$/i.test(doc.fileName || '');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={doc.title}
      subtitle={`${doc.fileName} • ${doc.category} • ${doc.fileSize || 'Sample Size'}`}
      maxWidth="max-w-3xl"
      footer={
        <>
          <button
            type="button"
            onClick={() => triggerSampleDocumentDownload(doc, previewUrl)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#2563EB] text-white hover:bg-blue-700 transition-colors"
          >
            <Download className="h-4 w-4" /> Download Document
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50"
          >
            Close
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={doc.status} />
            <span className="text-slate-600">
              Issue: <strong className="text-[#102A43]">{doc.issueDate || 'N/A'}</strong>
            </span>
            <span className="text-slate-600">
              Expiry: <strong className="text-[#102A43]">{doc.expiryDate || 'No Expiry'}</strong>
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Simulated Document Preview
          </span>
        </div>

        {/* Actual Browser File Preview or Built-in Sample Preview */}
        {previewUrl && isImage ? (
          <div className="border border-slate-200 rounded-lg bg-slate-100 p-3 flex items-center justify-center max-h-[420px] overflow-auto">
            <img
              src={previewUrl}
              alt={doc.title}
              className="max-h-[380px] object-contain rounded shadow-sm"
            />
          </div>
        ) : previewUrl && isPdf ? (
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-100">
            <iframe
              title={doc.title}
              src={previewUrl}
              className="w-full h-[400px]"
            />
          </div>
        ) : (
          <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-6">
            <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-lg shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5">
                  {isImage ? (
                    <ImageIcon className="h-6 w-6 text-[#2563EB]" />
                  ) : (
                    <FileText className="h-6 w-6 text-[#102A43]" />
                  )}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Sample Document Facsimile
                    </p>
                    <p className="text-sm font-semibold text-[#102A43]">{doc.fileName}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] border border-blue-200">
                  DEMO PREVIEW
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p>
                  <strong className="text-[#102A43]">Category:</strong> {doc.category}
                </p>
                <p>
                  <strong className="text-[#102A43]">Linked Reference:</strong>{' '}
                  <span className="font-mono">{doc.applicationRef || 'Institution Vault'}</span>
                </p>
                <p>
                  <strong className="text-[#102A43]">Officer / System Remarks:</strong>{' '}
                  {doc.remarks || 'No additional remarks.'}
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2 text-xs text-amber-800">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Pre-loaded demo items display a simulated document sheet. Upload any real PDF, JPG, or PNG from your device to inspect live browser-side rendering.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
