import React, { useMemo, useState } from 'react';
import { BookOpen, FileText, ShieldCheck, Search, CheckCircle2 } from 'lucide-react';
import { GUIDELINES_DATA } from '../../data/mockData';

export default function GuidelinesPage() {
  const [activeTab, setActiveTab] = useState('applications');
  const [query, setQuery] = useState('');

  const filteredAppTypes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GUIDELINES_DATA.applicationTypes;
    return GUIDELINES_DATA.applicationTypes.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.keyRequirements.some((r) => r.toLowerCase().includes(q))
    );
  }, [query]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GUIDELINES_DATA.documentNorms;
    return GUIDELINES_DATA.documentNorms.filter(
      (d) =>
        d.category.toLowerCase().includes(q) ||
        d.norm.toLowerCase().includes(q) ||
        d.format.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GUIDELINES_DATA.complianceRules;
    return GUIDELINES_DATA.complianceRules.filter(
      (r) =>
        r.metric.toLowerCase().includes(q) ||
        r.norm.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Sample Reference Handbook
          </span>
          <h1 className="text-3xl font-bold text-[#102A43] mt-1">
            Application &amp; Compliance Guidelines (Demo)
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Illustrative sample guidelines, statutory document norms, and compliance benchmarks used within the SmartVerify frontend prototype. Always consult official regulatory publications for real filings.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guidelines or documents..."
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'applications', label: 'Application Guidelines', icon: BookOpen },
          { id: 'documents', label: 'Document Requirements', icon: FileText },
          { id: 'compliance', label: 'Compliance Norms', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                active
                  ? 'bg-[#102A43] text-white border-[#102A43]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'applications' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAppTypes.map((app) => (
            <div
              key={app.title}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#102A43]">{app.title}</h2>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 shrink-0">
                  {app.timeline}
                </span>
              </div>
              <ul className="space-y-2">
                {app.keyRequirements.map((req) => (
                  <li key={req} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Document Category</th>
                  <th className="px-5 py-3.5">Accepted Format</th>
                  <th className="px-5 py-3.5">Max File Size</th>
                  <th className="px-5 py-3.5">Sample Compliance Norm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredDocs.map((doc) => (
                  <tr key={doc.category} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-[#102A43]">{doc.category}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#2563EB]">{doc.format}</td>
                    <td className="px-5 py-3.5 text-slate-600">{doc.maxSize}</td>
                    <td className="px-5 py-3.5 text-slate-600">{doc.norm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'compliance' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Compliance Parameter</th>
                  <th className="px-5 py-3.5">Sample Standard</th>
                  <th className="px-5 py-3.5">Verification Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredRules.map((rule) => (
                  <tr key={rule.metric} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-[#102A43]">{rule.metric}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-[#16A34A] border border-emerald-200">
                        {rule.norm}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{rule.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
