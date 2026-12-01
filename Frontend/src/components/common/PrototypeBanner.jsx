import React from 'react';
import { Info } from 'lucide-react';

export default function PrototypeBanner({ compact = false }) {
  return (
    <div
      className={`bg-[#102A43] text-slate-100 border-b border-slate-700/60 no-print ${
        compact ? 'py-1.5 px-4 text-xs' : 'py-2 px-4 text-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
          <span>
            <strong>Frontend Prototype Demonstration:</strong> Uses fictional sample data and browser{' '}
            <code className="text-blue-200 font-mono">localStorage</code> only. Not an official AICTE portal.
          </span>
        </div>
        <span className="hidden md:inline-block text-[11px] text-slate-300">
          All verifications, reports &amp; payments are simulated
        </span>
      </div>
    </div>
  );
}
