import React from 'react';

export default function Logo({ dark = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="h-9 w-9 rounded-lg bg-[#102A43] border border-[#2563EB]/40 flex items-center justify-center shadow-sm shrink-0">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2L4 5.5V11.5C4 16.74 7.41 21.62 12 23C16.59 21.62 20 16.74 20 11.5V5.5L12 2Z"
            stroke="#60A5FA"
            strokeWidth="1.8"
            fill="#1E3A8A"
            fillOpacity="0.45"
          />
          <path
            d="M8.5 12.2L10.9 14.6L15.8 9.5"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-bold text-[15px] tracking-tight ${
                dark ? 'text-white' : 'text-[#102A43]'
              }`}
            >
              AICTE <span className="text-[#2563EB]">SmartVerify</span>
            </span>
          </div>
          <p
            className={`text-[10px] font-medium uppercase tracking-wider ${
              dark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Verification Portal · Demo
          </p>
        </div>
      )}
    </div>
  );
}
