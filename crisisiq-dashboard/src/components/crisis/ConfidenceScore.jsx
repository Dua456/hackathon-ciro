import React from 'react';

export default function ConfidenceScore({ score }) {
  const getRating = (val) => {
    if (val >= 0.80) return { label: 'High Confidence', color: 'text-emergency-normal bg-emergency-normal/10' };
    if (val >= 0.60) return { label: 'Moderate Confidence', color: 'text-emergency-warning bg-emergency-warning/10' };
    return { label: 'Low Confidence', color: 'text-emergency-critical bg-emergency-critical/10' };
  };

  const rating = getRating(score);

  return (
    <div className="flex items-center gap-1.5 font-mono text-[9px]">
      <span className="text-slate-500 uppercase">AI CONFIDENCE:</span>
      <span className={`px-2 py-0.5 rounded font-bold ${rating.color}`}>
        {Math.round(score * 100)}% ({rating.label})
      </span>
    </div>
  );
}
