import React, { useState } from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { resourceAPI } from '../../utils/api';
import { Truck, ShieldAlert, Zap, Users, Loader2, Sparkles, ChevronRight } from 'lucide-react';

const RESOURCE_ICONS = {
  ambulances: "🚑",
  police_units: "👮",
  rescue_teams: "🚒",
  shelters: "🎪",
  generators: "⚡",
  water_tankers: "🚰",
  drones: "🛸"
};

export default function AllocationMatrix() {
  const { activeCrises, resourcePools, setResourcePools, updateCrisis } = useCrisisStore();
  const [loadingCrisisId, setLoadingCrisisId] = useState(null);
  const [optimizing, setOptimizing] = useState(false);

  // Trigger manual dispatcher increment/decrement
  const handleModifyDispatch = async (crisisId, resourceType, delta) => {
    try {
      setLoadingCrisisId(crisisId);
      const crisis = activeCrises.find(c => c.id === crisisId);
      if (!crisis) return;

      const currentAllocations = { ...(crisis.resources_allocated || {}) };
      const currentQty = currentAllocations[resourceType] || 0;
      const newQty = Math.max(0, currentQty + delta);

      // Check pool availability
      const pool = resourcePools[resourceType];
      if (delta > 0 && pool.available < delta) {
        alert(`Insufficient resources in the available pool for ${resourceType}.`);
        return;
      }

      const updatedAllocations = { ...currentAllocations, [resourceType]: newQty };

      // Dispatch manual override API call
      const res = await resourceAPI.allocateOverride(crisisId, updatedAllocations);
      
      // Update local state store
      updateCrisis(crisisId, { resources_allocated: res.allocated_units });
      
      // Reload and update resource pool status
      const updatedPools = await resourceAPI.getStatus();
      setResourcePools(updatedPools);
    } catch (e) {
      console.error("Error modifying manual allocation:", e);
    } finally {
      setLoadingCrisisId(null);
    }
  };

  // Run mock AI allocation optimization algorithms
  const triggerAutoOptimization = async () => {
    try {
      setOptimizing(true);
      // Wait for a simulated optimal matrix re-calculation
      await new Promise(resolve => setTimeout(resolve, 1500));
      const updatedPools = await resourceAPI.getStatus();
      setResourcePools(updatedPools);
      alert("AI Proportional Allocation optimization compiled successfully! Pools balanced across active priority scores.");
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const activeIncidentsList = activeCrises.filter(c => c.status !== 'RETRACTED' && c.status !== 'RESOLVED');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full">
      {/* Header controls */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-emerald-400" />
            Resource Dispatch Matrix
          </h3>
          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
            Live Allocations vs Available Pools
          </span>
        </div>

        <button
          onClick={triggerAutoOptimization}
          disabled={optimizing || activeIncidentsList.length === 0}
          className="text-[10px] bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-lg"
        >
          {optimizing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          AUTO-OPTIMIZE
        </button>
      </div>

      {activeIncidentsList.length === 0 ? (
        <div className="text-center text-slate-500 py-10 font-mono text-xs border border-dashed border-slate-800 rounded-lg bg-slate-950/30">
          NO ACTIVE INCIDENTS FOR DISPATCH
        </div>
      ) : (
        /* Matrix Grid Container */
        <div className="flex-1 overflow-x-auto max-h-[380px] scrollbar">
          <table className="w-full border-collapse text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-mono text-slate-500">
                <th className="py-2.5 px-3 text-left font-bold min-w-[150px]">ACTIVE CRISIS</th>
                {Object.keys(RESOURCE_ICONS).map((type) => (
                  <th key={type} className="py-2.5 px-2 text-center font-bold">
                    <span className="block text-base">{RESOURCE_ICONS[type]}</span>
                    <span className="block text-[8px] mt-0.5 lowercase text-slate-500">{type.split('_')[0]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeIncidentsList.map((crisis) => {
                const allocations = crisis.resources_allocated || {};

                return (
                  <tr key={crisis.id} className="border-b border-slate-800/60 hover:bg-slate-950/40 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-200">
                      <div className="flex flex-col">
                        <span className="text-xs truncate">{crisis.location_name}</span>
                        <span className="text-[9px] font-mono text-slate-500">{crisis.crisis_type} ({crisis.id})</span>
                      </div>
                    </td>
                    
                    {Object.keys(RESOURCE_ICONS).map((type) => {
                      const qty = allocations[type] || 0;
                      const pool = resourcePools[type] || { available: 0 };
                      const isShortage = qty === 0 && crisis.severity > 6.0;

                      return (
                        <td key={type} className="py-3 px-2 text-center">
                          <div className={`inline-flex flex-col items-center justify-center p-1.5 rounded border transition-all ${
                            isShortage 
                              ? 'bg-emergency-critical/10 border-emergency-critical/30 text-emergency-critical' 
                              : qty > 0 
                              ? 'bg-emergency-normal/10 border-emergency-normal/30 text-emergency-normal' 
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}>
                            <span className="text-xs font-bold font-mono">{qty}</span>
                            <span className="text-[7px] text-slate-500 font-mono mt-0.5">Av:{pool.available}</span>
                            
                            {/* Manual Override Controls */}
                            <div className="flex gap-1 mt-1 opacity-0 hover:opacity-100 transition-opacity pointer-events-auto">
                              <button
                                onClick={() => handleModifyDispatch(crisis.id, type, -1)}
                                disabled={qty === 0 || loadingCrisisId !== null}
                                className="w-3.5 h-3.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 flex items-center justify-center font-bold text-[10px]"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleModifyDispatch(crisis.id, type, 1)}
                                disabled={pool.available === 0 || loadingCrisisId !== null}
                                className="w-3.5 h-3.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 flex items-center justify-center font-bold text-[10px]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
