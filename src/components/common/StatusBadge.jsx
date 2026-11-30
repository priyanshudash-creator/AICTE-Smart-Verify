import React from 'react';

const STATUS_STYLES = {
  // Success / Approved / Verified
  'Approved (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  'Verified (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  'Resolved (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  'Successful (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  'Compliant (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  'Active (Demo)': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Pass: 'bg-emerald-50 text-[#16A34A] border-emerald-200',

  // Secondary / Info / In Review / Resubmitted
  Submitted: 'bg-blue-50 text-[#2563EB] border-blue-200',
  Uploaded: 'bg-blue-50 text-[#2563EB] border-blue-200',
  'Reviewed (Demo)': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Resubmitted: 'bg-sky-50 text-sky-700 border-sky-200',
  'Re-Scrutiny Pending': 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-blue-50 text-[#2563EB] border-blue-200',

  // Pending / Warning
  'Under Scrutiny': 'bg-amber-50 text-[#D97706] border-amber-200',
  'Pending Review': 'bg-amber-50 text-[#D97706] border-amber-200',
  'Pending Final Review (Demo)': 'bg-amber-50 text-[#D97706] border-amber-200',
  'Pending Approval (Demo)': 'bg-amber-50 text-[#D97706] border-amber-200',
  Pending: 'bg-amber-50 text-[#D97706] border-amber-200',
  'Awaiting Scrutiny': 'bg-amber-50 text-[#D97706] border-amber-200',
  'Under Correction': 'bg-amber-50 text-[#D97706] border-amber-200',
  Medium: 'bg-amber-50 text-[#D97706] border-amber-200',

  // Deficiency / Rejected / Expired / Failed
  'Deficiency Raised': 'bg-red-50 text-[#DC2626] border-red-200',
  'Deficiency Pending': 'bg-red-50 text-[#DC2626] border-red-200',
  Open: 'bg-red-50 text-[#DC2626] border-red-200',
  Expired: 'bg-red-50 text-[#DC2626] border-red-200',
  'Rejected (Demo)': 'bg-red-50 text-[#DC2626] border-red-200',
  'Failed (Demo)': 'bg-red-50 text-[#DC2626] border-red-200',
  Deficiency: 'bg-red-50 text-[#DC2626] border-red-200',
  High: 'bg-red-50 text-[#DC2626] border-red-200',

  // Neutral / Draft
  Draft: 'bg-slate-100 text-slate-700 border-slate-300',
  'Not Submitted': 'bg-slate-100 text-slate-600 border-slate-300',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}
