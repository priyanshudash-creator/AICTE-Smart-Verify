import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Layers, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
          About SmartVerify
        </span>
        <h1 className="text-3xl font-bold text-[#102A43] mt-2">
          Simplifying Institutional Application &amp; Verification Workflows
        </h1>
        <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
          AICTE SmartVerify is a modern, enterprise-grade frontend prototype created to demonstrate transparent digital workflows for higher and technical education institutions applying for Extensions of Approval, new programmes, intake revisions, and institutional updates.
        </p>
      </div>

      {/* Purpose & Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Layers,
            title: 'Unified Data Flow',
            desc: 'Institution profiles, document vaults, and 7-step application forms share unified browser state so filing details remain consistent across submissions.',
          },
          {
            icon: RefreshCw,
            title: 'Closed-Loop Deficiency Handling',
            desc: 'When a Verification Officer raises a deficiency during scrutiny, the Institution Admin immediately receives a tracked task and can resubmit corrected evidence into the Re-Scrutiny queue.',
          },
          {
            icon: ShieldCheck,
            title: 'Transparent Oversight',
            desc: 'The AICTE Official monitoring interface aggregates application pipelines, pending account registrations, compliance analytics, and simulated EoA generation.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3"
            >
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-100">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#102A43]">{card.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Role Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#102A43]">Three Integrated Portal Perspectives</h2>
          <p className="text-sm text-slate-600 mt-1">
            Switch seamlessly between roles inside the portal to see how changes propagate in real time via <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              role: 'Institution Administrator',
              items: [
                'Edit Institution Profile & Course Intake',
                'Create & submit 7-step applications',
                'Upload & preview statutory documents',
                'Resolve deficiencies with corrected files',
              ],
            },
            {
              role: 'Verification Officer (Scrutiny)',
              items: [
                'Inspect submitted applications & documents',
                'Complete standardized compliance checklist',
                'Raise deficiencies or request corrections',
                'Conduct Re-Scrutiny on resubmitted items',
              ],
            },
            {
              role: 'AICTE Official (Demo Oversight)',
              items: [
                'Monitor applications across institutions',
                'Approve pending prototype registrations',
                'Issue final simulated Approval & EoA Reports',
                'Analyze trends with Recharts dashboards',
              ],
            },
          ].map((box) => (
            <div
              key={box.role}
              className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <h3 className="font-semibold text-[#102A43] text-base">{box.role}</h3>
              <ul className="space-y-2">
                {box.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Try the Demo Portal <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#102A43] text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Contact Prototype Team
          </Link>
        </div>
      </div>
    </div>
  );
}
