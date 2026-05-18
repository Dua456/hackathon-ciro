import React from 'react';
import { useCrisisStore } from '../store/crisisStore';
import AgentTracePanel from '../components/antigravity/AgentTracePanel';
import { ArrowLeft, Cpu, Activity, Info } from 'lucide-react';

export default function AgentTraces() {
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
              Antigravity Multi-Agent Console
            </h1>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">
              LLM PIPELINES EXECUTION TRACES AUDITOR
            </span>
          </div>
        </div>
      </header>

      {/* Main split grid */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 items-stretch">
        {/* Left Side: Pipeline step cards (60% equivalent) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col">
          <AgentTracePanel />
        </div>

        {/* Right Side: Agent explanations details (40% equivalent) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              Agent Architecture Specs
            </h3>

            <div className="space-y-3 font-mono text-[10px] text-slate-400">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-1">
                <span className="text-slate-200 font-bold block text-xs">Signal Fusion Agent</span>
                <p className="text-[10.5px] leading-relaxed text-slate-400 mt-1">
                  Integrates crowdsourced citizen social data with rainfall gauges and GPS coordinate maps in parallel. Computes dynamic source credibility ratings.
                </p>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-1">
                <span className="text-slate-200 font-bold block text-xs">Discrepancy Classifier Agent</span>
                <p className="text-[10.5px] leading-relaxed text-slate-400 mt-1">
                  Processes semantic incident categorization and executes contradiction algorithms (identifying storm reports while rainfall maps show dry weather).
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
