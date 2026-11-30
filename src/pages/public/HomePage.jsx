import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  FolderKanban,
  AlertTriangle,
  ClipboardCheck,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Building2,
  UserCheck,
  Landmark,
  Clock,
} from 'lucide-react';

const FEATURES = [
  {
    icon: FileCheck2,
    title: 'Multi-Step Application Wizard',
    description:
      'Structured 7-stage digital filing for EoA, New Programmes, Intake Increase, Closure, and Institutional Modifications with draft saving.',
  },
  {
    icon: FolderKanban,
    title: 'Browser-Side Document Vault',
    description:
      'Categorized uploads across 8 statutory folders with expiry tracking, drag-and-drop selection, and instant PDF/image preview.',
  },
  {
    icon: AlertTriangle,
    title: 'Deficiency & Remediation Tracker',
    description:
      'Transparent deficiency log showing raised remarks, deadlines, corrected document re-uploads, and status timelines.',
  },
  {
    icon: ClipboardCheck,
    title: 'Scrutiny & Re-Scrutiny Workbench',
    description:
      'Dedicated Verification Officer interface with compliance checklists, observations, deficiency raising, and re-scrutiny review.',
  },
  {
    icon: BarChart3,
    title: 'Compliance Analytics & EoA Reports',
    description:
      'Interactive visualizations, CSV exports, and downloadable sample Extension of Approval (EoA) reports.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Portal Simulation',
    description:
      'Evaluate complete end-to-end workflows across Institution Administrator, Verification Officer, and AICTE Official views.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Register & Complete Profile',
    detail: 'Set up institutional particulars, AICTE Permanent ID, affiliated university, and course intake data.',
  },
  {
    step: '02',
    title: 'Upload Statutory Documents',
    detail: 'Organize Land, Building, Fire NOC, Faculty, and Infrastructure records in the Document Vault.',
  },
  {
    step: '03',
    title: 'Submit Application & Fee Demo',
    detail: 'Complete the 7-section multi-step application form, preview dossier, and generate a reference number.',
  },
  {
    step: '04',
    title: 'Scrutiny, Re-Scrutiny & EoA',
    detail: 'Verification Officers review compliance, raise or resolve deficiencies, and Officials issue demo EoA reports.',
  },
];

const BENEFITS = [
  {
    icon: Building2,
    audience: 'For Educational Institutions',
    points: [
      'Save drafts anytime and track application milestones cleanly',
      'Spot expiring Fire Safety or NOC certificates before filing',
      'Respond to deficiencies directly with supporting evidence',
    ],
  },
  {
    icon: UserCheck,
    audience: 'For Verification Officers',
    points: [
      'Inspect applications, institution data, and documents side-by-side',
      'Standardized compliance checklist with remarks and deficiency triggers',
      'Dedicated Re-Scrutiny queue for resubmitted corrections',
    ],
  },
  {
    icon: Landmark,
    audience: 'For Regulatory Reviewers',
    points: [
      'Real-time visibility across pending, under-review, and deficient filings',
      'Institutional directory with registration approval controls',
      'Actionable charts, CSV summaries, and sample EoA issuance',
    ],
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#102A43] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
              Government-Enterprise UI Prototype · Simulated Workflow
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              AICTE <span className="text-[#60A5FA]">SmartVerify</span>
            </h1>
            <p className="text-lg sm:text-xl font-medium text-blue-100">
              Smart Institutional Application &amp; Verification Management System
            </p>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              A unified digital prototype demonstrating how technical institutions, verification officers, and regulatory officials manage approvals, statutory documents, deficiency remediation, and scrutiny workflows with clarity and speed.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#2563EB] hover:bg-blue-600 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Access Demo Portal <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#102A43] hover:bg-slate-100 text-sm font-semibold transition-colors"
              >
                Register Institution
              </Link>
              <Link
                to="/approval-process"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/25 text-slate-100 hover:bg-white/10 text-sm font-medium transition-colors"
              >
                Approval Timeline
              </Link>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/5 border border-white/15 rounded-2xl p-6 space-y-4 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Interactive Prototype Capabilities
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                  3 Live Roles
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-left">
                {[
                  { label: 'Application Types', val: '6 Workflows' },
                  { label: 'Document Vault', val: '8 Categories' },
                  { label: 'Scrutiny Stages', val: 'Initial + Re-Scrutiny' },
                  { label: 'Browser State', val: 'localStorage Sync' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-[#0A1C2E]/70 border border-white/10 rounded-xl p-3.5"
                  >
                    <p className="text-[11px] text-slate-300">{stat.label}</p>
                    <p className="text-sm font-semibold text-white mt-1">{stat.val}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                <Clock className="h-4 w-4 text-[#60A5FA] shrink-0" />
                <span>Sign in with 1-click preset demo accounts on the Login page.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Project Introduction
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
              Modernizing Institutional Compliance &amp; Verification
            </h2>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Managing annual Extension of Approval (EoA), new programme proposals, infrastructure evidence, and deficiency corrections often involves fragmented spreadsheets and manual follow-ups. <strong>AICTE SmartVerify</strong> demonstrates a cohesive, single-window frontend workspace that connects institutional submissions directly with officer scrutiny checklists and oversight analytics.
            </p>
          </div>
          <div className="lg:col-span-5 bg-[#F5F7FA] border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#102A43]">Prototype Scope Note</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This is an educational and UI/UX frontend demonstration built with React, Tailwind CSS, and Recharts. All institutional records, scrutiny decisions, payment receipts, and EoA reports are simulated locally in your browser.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Read full architecture overview <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Core Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] mt-1">
            Built for Structured Verification Workflows
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Every module is designed around clarity, auditability, and frictionless user interactions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-[#2563EB]/40 transition-all"
              >
                <div className="h-10 w-10 rounded-lg bg-blue-50 text-[#2563EB] border border-blue-100 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#102A43]">{feat.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                How It Works
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] mt-1">
                Four-Stage Verification Lifecycle
              </h2>
            </div>
            <Link
              to="/approval-process"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              Explore detailed timeline <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#102A43] text-white mb-3">
                    STEP {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-[#102A43]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Stakeholder Value
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] mt-1">
            Designed Around Every Role in the Ecosystem
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.audience}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-[#102A43] text-white flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#102A43]">{b.audience}</h3>
                </div>
                <ul className="space-y-2.5">
                  {b.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#102A43] text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl font-bold">Ready to Explore the SmartVerify Interface?</h2>
            <p className="text-sm text-slate-300">
              Sign in with one of the three preset demo personas or register a sample institution account to test the complete frontend lifecycle.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
            >
              Launch Demo Login
            </Link>
            <Link
              to="/guidelines"
              className="px-5 py-2.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-medium transition-colors"
            >
              Read Guidelines
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
