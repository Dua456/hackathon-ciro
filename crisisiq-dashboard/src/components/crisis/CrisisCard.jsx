import React, { useState } from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { crisisAPI, resourceAPI } from '../../utils/api';
import SeverityGauge from './SeverityGauge';
import ConfidenceScore from './ConfidenceScore';
import { MapPin, Users, Clock, ShieldCheck, ShieldAlert, RefreshCw, Loader2 } from 'lucide-react';

export default function CrisisCard({ crisis, showTimeline = false }) {
  const { updateCrisis, setSelectedCrisisId, setResourcePools } = useCrisisStore();
  const [acting, setActing] = useState(false);

  const handleVerify = async () => {
    try {
      setActing(true);
      const res = await crisisAPI.verify(
        crisis.id, 
        'CONFIRMED', 
        'Field operations team inspection confirms active incident parameters. Deploying assets.'
      );
      updateCrisis(crisis.id, { status: 'CONFIRMED', verification_notes: res.crisis.verification_notes });
    } catch (e) {
      console.error(e);
    } finally {
      setActing(false);
    }
  };

  const handleRetract = async () => {
    const rationale = prompt("Enter Operator Retraction Rationale:", "Local water sensor malfunction, no active flooding threat detected.");
    if (!rationale) return;

    try {
      setActing(true);
      await crisisAPI.retract(crisis.id, rationale);
      
      updateCrisis(crisis.id, { 
        status: 'RETRACTED', 
        verification_notes: `RETRACTED BY OPERATOR: ${rationale}`,
        resources_allocated: {} 
      });

      const updatedPools = await resourceAPI.getStatus();
      setResourcePools(updatedPools);
    } catch (e) {
      console.error(e);
    } finally {
      setActing(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-emergency-critical text-slate-950 font-bold';
      case 'PROBABLE':
        return 'bg-emergency-stretched text-slate-950 font-bold';
      case 'UNVERIFIED':
        return 'bg-emergency-warning text-slate-950 font-bold';
      case 'RESOLVED':
        return 'bg-emergency-normal text-slate-950 font-bold';
      default:
        return 'bg-slate-800 text-slate-400';
    }
  };

  return (
    <div className="bg-slate-950/80 border border-slate-800 hover:border-slate-700/80 p-4 rounded-xl shadow-lg transition-all flex flex-col gap-3.5">
      {/* Header bar */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-xl shadow">
            {crisis.crisis_type === 'FLOOD' ? '🌊' :
             crisis.crisis_type === 'HEATWAVE' ? '🔥' :
             crisis.crisis_type === 'POWER_OUTAGE' ? '⚡' : '⚠️'}
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-xs flex items-center gap-2">
              {crisis.crisis_type} incident
              <span className={`text-[8px] px-1.5 py-0.5 rounded font-extrabold tracking-wider ${getStatusColor(crisis.status)}`}>
                {crisis.status}
              </span>
            </h4>
            <span className="text-[9px] font-mono text-slate-500 block">ID: {crisis.id}</span>
          </div>
        </div>

        {/* Severity dial using Subcomponent */}
        <SeverityGauge value={crisis.severity} />
      </div>

      {/* Confidence metric */}
      <ConfidenceScore score={crisis.confidence} />

      {/* Stats items */}
      <div className="grid grid-cols-3 gap-2 border-y border-slate-900 py-3 text-[10px] font-mono text-slate-400">
        <div className="flex items-center gap-1.5 bg-slate-900/50 p-1.5 rounded border border-slate-900">
          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <div className="truncate">
            <span className="text-[7px] text-slate-500 block">ZONE</span>
            <span className="font-semibold text-slate-300">{crisis.location_name}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900/50 p-1.5 rounded border border-slate-900">
          <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <div>
            <span className="text-[7px] text-slate-500 block">AFFECTED POP</span>
            <span className="font-semibold text-slate-300">{(crisis.affected_population / 1000).toFixed(0)}k</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900/50 p-1.5 rounded border border-slate-900">
          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <div>
            <span className="text-[7px] text-slate-500 block">EST. TIME</span>
            <span className="font-semibold text-slate-300">{crisis.expected_duration_hours || 12}h</span>
          </div>
        </div>
      </div>

      {/* Assigned assets list */}
      <div className="flex items-center justify-between text-[9px] font-mono border-b border-slate-900 pb-3">
        <span className="text-slate-500 uppercase">Dispatched Resources:</span>
        <div className="flex gap-1.5">
          {Object.entries(crisis.resources_allocated || {}).map(([type, qty]) => {
            if (qty === 0) return null;
            const icon = type === 'ambulances' ? '🚑' : type === 'police_units' ? '👮' : type === 'rescue_teams' ? '🚒' : '🛠️';
            return (
              <span key={type} className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-semibold" title={type}>
                {icon} {qty}
              </span>
            );
          })}
        </div>
      </div>

      {/* Actions toolbar */}
      <div className="flex justify-between items-center gap-2">
        <button
          onClick={() => setSelectedCrisisId(crisis.id)}
          className="bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700/80 text-slate-300 font-semibold px-2.5 py-1.5 rounded-lg text-[10px] transition-all flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3 text-slate-400" />
          Inspect Track
        </button>

        <div className="flex gap-2">
          {crisis.status === 'UNVERIFIED' && (
            <button
              onClick={handleVerify}
              disabled={acting}
              className="bg-emergency-normal hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all flex items-center gap-1 shadow-lg shadow-emerald-950/10"
            >
              {acting ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              Verify
            </button>
          )}

          {crisis.status !== 'RETRACTED' && crisis.status !== 'RESOLVED' && (
            <button
              onClick={handleRetract}
              disabled={acting}
              className="bg-slate-900 border border-slate-800 hover:bg-red-500/10 hover:border-red-500/30 text-emergency-critical font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all flex items-center gap-1"
            >
              {acting ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              Retract
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
