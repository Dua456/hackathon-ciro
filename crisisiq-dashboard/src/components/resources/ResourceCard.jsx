import React from 'react';

export default function ResourceCard({ name, pool, icon }) {
  // Calculate percentage deployed
  const pctDeployed = pool.total > 0 ? (pool.deployed / pool.total) * 100 : 0;

  return (
    <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex flex-col gap-3 shadow transition-all hover:border-slate-700/60">
      {/* Icon and label */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="text-xs font-bold text-slate-200 capitalize">{name.replace('_', ' ')}</span>
        </div>
        
        <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-900 border border-slate-800/80 px-2 py-0.5 rounded">
          POOL: {pool.total}
        </span>
      </div>

      {/* Counters grid */}
      <div className="grid grid-cols-3 gap-1 text-center font-mono text-[10px] border-y border-slate-900/60 py-2 text-slate-400">
        <div>
          <span className="text-[7px] text-slate-500 block">AVAILABLE</span>
          <span className="font-bold text-emergency-normal">{pool.available}</span>
        </div>
        <div>
          <span className="text-[7px] text-slate-500 block">DEPLOYED</span>
          <span className="font-bold text-emergency-critical">{pool.deployed}</span>
        </div>
        <div>
          <span className="text-[7px] text-slate-500 block">RETURNING</span>
          <span className="font-bold text-blue-400">{pool.returning || 0}</span>
        </div>
      </div>

      {/* Loading bar visual indicator */}
      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full bg-emergency-critical transition-all"
          style={{ width: `${pctDeployed}%` }}
        />
      </div>
    </div>
  );
}
