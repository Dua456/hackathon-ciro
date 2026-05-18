import React from 'react';

export default function StatCard({ title, value, icon, subtext, trendColor = 'text-slate-400' }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl shadow-lg flex justify-between items-center transition-all hover:border-slate-700/60">
      <div>
        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">{title}</span>
        <span className="text-2xl font-black text-slate-100 block mt-1">{value}</span>
        {subtext && <span className={`text-[8px] font-mono block mt-1 uppercase ${trendColor}`}>{subtext}</span>}
      </div>
      
      <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-850 flex items-center justify-center">
        {icon}
      </div>
    </div>
  );
}
