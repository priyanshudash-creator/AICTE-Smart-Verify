import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'navy',
  onClick,
}) {
  const accentMap = {
    navy: 'bg-navy-50 text-[#102A43] border-navy-100',
    royal: 'bg-blue-50 text-[#2563EB] border-blue-100',
    success: 'bg-emerald-50 text-[#16A34A] border-emerald-100',
    pending: 'bg-amber-50 text-[#F59E0B] border-amber-100',
    danger: 'bg-red-50 text-[#DC2626] border-red-100',
  };

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`sv-card bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-sm text-left w-full transition-all ${
        onClick ? 'hover:border-[#2563EB]/50 hover:shadow-md cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
            {title}
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43] sv-text-primary tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 sv-text-muted truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`h-10 w-10 rounded-lg border flex items-center justify-center shrink-0 ${
              accentMap[accent] || accentMap.navy
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
