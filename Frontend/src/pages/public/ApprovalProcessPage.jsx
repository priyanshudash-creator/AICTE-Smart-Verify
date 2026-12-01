import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  FolderUp,
  FilePlus2,
  ClipboardCheck,
  RefreshCw,
  FileBadge2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const TIMELINE_STEPS = [
  {
    id: 1,
    icon: UserPlus,
    phase: 'Stage 1',
    title: 'Institution Registration & Profile Setup',
    owner: 'Institution Administrator',
    duration: 'Day 1 (Simulated)',
    summary:
      'Institution registers an account and completes mandatory institutional metadata including AICTE Permanent ID, affiliated university, head of institution, and current approved course intake.',
    deliverables: [
      'Completed Institution Profile (100% indicator)',
      'Verified official email & contact details (Demo)',
      'Active programme & intake table',
    ],
  },
  {
    id: 2,
    icon: FolderUp,
    phase: 'Stage 2',
    title: 'Statutory Document Preparation & Upload',
    owner: 'Institution Administrator',
    duration: 'Days 2–4 (Simulated)',
    summary:
      'Upload Land, Building, Fire Safety NOC, Faculty, Accreditation, and Infrastructure records into the categorized Document Management vault with issue and expiry dates.',
    deliverables: [
      'Categorized PDF / JPG / PNG evidence',
      'Zero expired Fire Safety or State NOC certificates',
      'Linked checklist items ready for application',
    ],
  },
  {
    id: 3,
    icon: FilePlus2,
    phase: 'Stage 3',
    title: 'Multi-Step Application & Demo Fee Submission',
    owner: 'Institution Administrator',
    duration: 'Days 5–6 (Simulated)',
    summary:
      'Complete the 7-section application wizard (Institution Details, Programmes, Faculty, Infrastructure, Documents, Declaration, Review) and submit to generate a unique reference number.',
    deliverables: [
      'Generated Reference ID (e.g., SV-2026-EOA-XXXX)',
      'Signed digital declaration (Demo)',
      'Simulated fee receipt logged in Payment History',
    ],
  },
  {
    id: 4,
    icon: ClipboardCheck,
    phase: 'Stage 4',
    title: 'Initial Verification & Officer Scrutiny',
    owner: 'Verification Officer (Demo)',
    duration: 'Days 7–14 (Simulated)',
    summary:
      'Verification Officer inspects the dossier, previews uploaded files, evaluates the 7-point compliance checklist, and records structured observations.',
    deliverables: [
      'Completed compliance checklist',
      'Either "Reviewed (Demo)" or "Deficiency Raised"',
      'Formal remarks recorded in application log',
    ],
  },
  {
    id: 5,
    icon: RefreshCw,
    phase: 'Stage 5',
    title: 'Deficiency Remediation & Re-Scrutiny',
    owner: 'Institution & Verification Officer',
    duration: 'Days 15–20 (Simulated)',
    summary:
      'If deficiencies exist, the institution uploads corrected documents and compliance explanations. The Verification Officer evaluates the submission in the Re-Scrutiny Queue.',
    deliverables: [
      'Corrected document attachments',
      'Timestamped audit history of responses',
      'Deficiency status updated to Resolved (Demo)',
    ],
  },
  {
    id: 6,
    icon: FileBadge2,
    phase: 'Stage 6',
    title: 'Official Review & EoA Report Issuance',
    owner: 'AICTE Official (Demo)',
    duration: 'Days 21–25 (Simulated)',
    summary:
      'AICTE Official Directorate monitors reviewed applications, grants simulated approval, and generates a downloadable sample Extension of Approval (EoA) report.',
    deliverables: [
      'Application status set to Approved (Demo)',
      'Sample EoA Report published with approved intake',
      'Notification sent to Institution Administrator',
    ],
  },
];

export default function ApprovalProcessPage() {
  const [selectedId, setSelectedId] = useState(1);
  const selected = TIMELINE_STEPS.find((s) => s.id === selectedId) || TIMELINE_STEPS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
          Application Journey
        </span>
        <h1 className="text-3xl font-bold text-[#102A43] mt-1">
          Step-by-Step Verification &amp; Approval Timeline
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-3xl">
          Click any milestone below to inspect stakeholder responsibilities, expected deliverables, and how the prototype models scrutiny and re-scrutiny.
        </p>
      </div>

      {/* Interactive Timeline Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Vertical Timeline */}
        <div className="lg:col-span-6 space-y-3">
          {TIMELINE_STEPS.map((step, index) => {
            const Icon = step.icon;
            const active = step.id === selectedId;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setSelectedId(step.id)}
                className={`w-full text-left rounded-xl border p-4 transition-all flex items-start gap-4 ${
                  active
                    ? 'bg-white border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F0F4F8] text-[#102A43]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {index < TIMELINE_STEPS.length - 1 && (
                    <span className="text-[10px] text-slate-400 mt-1 font-mono">#{step.id}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                      {step.phase}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">{step.duration}</span>
                  </div>
                  <h2 className="text-base font-semibold text-[#102A43] mt-0.5">{step.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">Responsible: {step.owner}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                {selected.phase} Details
              </span>
              <h3 className="text-xl font-bold text-[#102A43] mt-1">{selected.title}</h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
              {selected.duration}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Primary Stakeholder
            </p>
            <p className="text-sm font-medium text-[#102A43]">{selected.owner}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Stage Overview
            </p>
            <p className="text-sm text-[#334155] leading-relaxed">{selected.summary}</p>
          </div>

          <div className="space-y-2.5 bg-[#F5F7FA] border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#102A43]">
              Key Outputs &amp; Deliverables (Simulated)
            </p>
            <ul className="space-y-2">
              {selected.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={selectedId === 1}
                onClick={() => setSelectedId((id) => Math.max(1, id - 1))}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Previous Stage
              </button>
              <button
                type="button"
                disabled={selectedId === TIMELINE_STEPS.length}
                onClick={() => setSelectedId((id) => Math.min(TIMELINE_STEPS.length, id + 1))}
                className="px-3.5 py-2 rounded-lg bg-[#102A43] text-white text-xs font-medium hover:bg-[#1E3A5F] disabled:opacity-40"
              >
                Next Stage
              </button>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Simulate in Portal <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
