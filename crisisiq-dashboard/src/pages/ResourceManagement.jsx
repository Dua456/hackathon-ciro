import React from 'react';
import { useCrisisStore } from '../store/crisisStore';
import ResourcePanel from '../components/resources/ResourcePanel';
import AllocationMatrix from '../components/resources/AllocationMatrix';
import { ArrowLeft, Truck, PackageCheck, AlertCircle } from 'lucide-react';

export default function ResourceManagement() {
  const { setActiveTab } = useCrisisStore();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Header */}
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
              Emergency Logistics Command
            </h1>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">
              RATIONING & VEHICLES OVERRIDE SYSTEMS
            </span>
          </div>
        </div>
      </header>

      {/* Logistics Split Layout */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 items-stretch">
        {/* Left Side: General Asset Inventories Panels (45% equivalent) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <ResourcePanel />
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col gap-3 font-mono text-[10px] text-slate-400">
            <span className="text-slate-200 font-bold uppercase flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-emergency-warning" />
              Rationing Directives
            </span>
            <p className="text-[11px] leading-relaxed text-slate-400 mt-1">
              Under multi-crisis contention (e.g. concurrent Floods and Heatwaves), the proportional allocator weights resources dispatches dynamically based on the computed incident priority matrices. 
            </p>
          </div>
        </div>

        {/* Right Side: Proportional Dispatches Matrix (55% equivalent) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col">
          <AllocationMatrix />
        </div>
      </main>
    </div>
  );
}
