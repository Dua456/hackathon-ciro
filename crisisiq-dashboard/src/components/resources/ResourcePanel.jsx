import React from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import ResourceCard from './ResourceCard';
import { RESOURCE_TYPES } from '../../utils/constants';
import { ShieldCheck } from 'lucide-react';

const ICONS = {
  ambulances: "🚑",
  police_units: "👮",
  rescue_teams: "🚒",
  shelters: "🎪",
  generators: "⚡",
  water_tankers: "🚰",
  drones: "🛸"
};

export default function ResourcePanel() {
  const { resourcePools } = useCrisisStore();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Central Resource Pools
          </h3>
          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
            EOC Emergency Assets Inventories
          </span>
        </div>
      </div>

      {/* Grid wrapper */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 gap-3 overflow-y-auto max-h-[360px] pr-1 scrollbar">
        {Object.entries(resourcePools).map(([key, pool]) => (
          <ResourceCard 
            key={key} 
            name={key} 
            pool={pool} 
            icon={ICONS[key] || "🛠️"} 
          />
        ))}
      </div>
    </div>
  );
}
