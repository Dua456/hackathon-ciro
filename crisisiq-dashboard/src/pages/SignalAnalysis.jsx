import React from 'react';
import { useCrisisStore } from '../store/crisisStore';
import SignalFeed from '../components/signals/SignalFeed';
import { ArrowLeft, Rss, ShieldAlert, BarChart3 } from 'lucide-react';

export default function SignalAnalysis() {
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
              Signal Fusion Analysis Workspace
            </h1>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">
              SOCIAL MEDIA FUSION & WEATHER RADARS INTEGRATOR
            </span>
          </div>
        </div>
      </header>

      {/* Signal auditor Workspace */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 items-stretch">
        {/* Left Side: Fused inflow scrolling list (55% equivalent) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col">
          <SignalFeed />
        </div>

        {/* Right Side: Credibility summary dashboard (45% equivalent) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Source Integrity Audit
            </h3>
            
            <div className="space-y-4 font-mono text-[10px] text-slate-400">
              {/* Social media trust details */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-1">
                <div className="flex justify-between items-center text-xs font-bold text-slate-200">
                  <span>Social Posts Feed</span>
                  <span className="text-blue-400">TRUST RATINGS</span>
                </div>
                <p className="text-[10.5px] leading-relaxed text-slate-400 mt-1">
                  Crowdsourced emergency feeds (Twitter, citizen posts) average credibility score is weighted at <span className="font-bold text-blue-400">62%</span>. Suspicious keywords automatically toggle false alarm check-backs.
                </p>
              </div>

              {/* Citizen Calls trust details */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-1">
                <div className="flex justify-between items-center text-xs font-bold text-slate-200">
                  <span>Emergency Dispatch Phone Calls</span>
                  <span className="text-emerald-400">TRUST RATINGS</span>
                </div>
                <p className="text-[10.5px] leading-relaxed text-slate-400 mt-1">
                  Verified emergency calls and localized operator direct inputs are default-weighted at a high trust value of <span className="font-bold text-emerald-400">92%</span>, instantly triggering priority ratings checks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
