import React from 'react';

export default function LoadingSpinner({ size = 'w-10 h-10', text = 'EOC System Processing...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6 text-center font-mono text-xs text-slate-500">
      <div className="relative flex items-center justify-center">
        <div className={`rounded-full border-2 border-slate-800 border-t-emerald-500 animate-spin ${size}`} />
      </div>
      {text && <span>{text}</span>}
    </div>
  );
}
