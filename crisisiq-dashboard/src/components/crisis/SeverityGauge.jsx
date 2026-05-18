import React from 'react';

export default function SeverityGauge({ value }) {
  const getColors = (val) => {
    if (val >= 8.0) return { text: 'text-emergency-critical', bg: 'bg-emergency-critical/20' };
    if (val >= 5.0) return { text: 'text-emergency-stretched', bg: 'bg-emergency-stretched/20' };
    return { text: 'text-emergency-warning', bg: 'bg-emergency-warning/20' };
  };

  const colors = getColors(value);

  return (
    <div className="flex flex-col items-end">
      <span className="text-[8px] font-mono text-slate-500 uppercase">Severity Gauge</span>
      <div className="flex items-baseline gap-0.5 mt-0.5">
        <span className={`text-base font-black font-mono ${colors.text}`}>
          {value.toFixed(1)}
        </span>
        <span className="text-[9px] text-slate-500">/10</span>
      </div>
    </div>
  );
}
