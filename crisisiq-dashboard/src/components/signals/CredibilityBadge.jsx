import React from 'react';

export default function CredibilityBadge({ score }) {
  const getBadgeColor = (val) => {
    if (val >= 0.80) return 'text-emergency-normal bg-emergency-normal/10 border-emergency-normal/20';
    if (val >= 0.60) return 'text-emergency-warning bg-emergency-warning/10 border-emergency-warning/20';
    return 'text-emergency-critical bg-emergency-critical/10 border-emergency-critical/20';
  };

  return (
    <div className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold flex items-center gap-1 ${getBadgeColor(score)}`}>
      <span>TRUST:</span>
      <span>{Math.round(score * 100)}%</span>
    </div>
  );
}
