import React from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { useCrisisData } from '../hooks/useCrisisData';
import CrisisCard from '../components/crisis/CrisisCard';
import CrisisTimeline from '../components/crisis/CrisisTimeline';
import { ArrowLeft, Clock, ShieldAlert, ShieldCheck, Ban, Sparkles, MapPin } from 'lucide-react';

export default function CrisisDetail() {
  const { selectedCrisisId, setSelectedCrisisId, activeCrises, setActiveTab } = useCrisisStore();
  const { verifyCrisis, retractCrisis } = useCrisisData();

  const crisis = activeCrises.find(c => c.id === selectedCrisisId);

  if (!crisis) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex flex-col items-center justify-center font-mono">
        <h4>INCIDENT RECORD NOT LOADED</h4>
        <button 
          onClick={() => setActiveTab('dashboard')} 
          className="mt-4 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg text-slate-200 text-xs hover:bg-slate-800 transition-all"
        >
          Return to EOC Console
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Page Header */}
      <header className="border-b border-slate-900 bg-slate-950 px-6 py-4 flex justify-between items-center z-40 sticky top-0 shadow-lg bg-opacity-90">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center hover:bg-slate-850 hover:text-slate-100 text-slate-400 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-black tracking-wider text-slate-100 uppercase">
              Incident Deep Dive Inspector
            </h1>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">
              CRISIS ID: {crisis.id} // ZONE: {crisis.location_name}
            </span>
          </div>
        </div>
      </header>

      {/* Deep-dive 2-column details split */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 items-stretch">
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          {/* Main overview card wrapper */}
          <CrisisCard crisis={crisis} />

          {/* Crisis geographical maps details list */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col gap-3 font-mono text-xs text-slate-400">
            <h4 className="font-bold text-slate-200 uppercase border-b border-slate-800 pb-1">Geospatial Coordinates</h4>
            <div className="grid grid-cols-2 gap-3 mt-1 text-[11px]">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-850 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[8px] text-slate-500 block">LATITUDE</span>
                  <span className="font-bold text-slate-300">{crisis.lat.toFixed(6)}</span>
                </div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-850 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[8px] text-slate-500 block">LONGITUDE</span>
                  <span className="font-bold text-slate-300">{crisis.lng.toFixed(6)}</span>
                </div>
              </div>
            </div>
            
            {/* Proximity Affected populations details */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 mt-2 space-y-1">
              <span className="text-[9px] text-slate-500 uppercase">Impact Boundary Profile</span>
              <p className="text-[11px] leading-relaxed text-slate-300">
                This {crisis.crisis_type} impacts a computed radius reach of <span className="font-bold text-emerald-400">{crisis.affected_radius_km} km</span> encompassing approximately <span className="font-bold text-emerald-400">{crisis.affected_population.toLocaleString()} citizens</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Column 2: chronological evolution timelines (60% equivalent) */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex-1">
            <CrisisTimeline crisis={crisis} />
          </div>
        </div>
      </main>
    </div>
  );
}
