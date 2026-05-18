import React, { useEffect, useState } from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { useWebSocket } from '../hooks/useWebSocket';
import { useCrisisData } from '../hooks/useCrisisData';
import { useResources } from '../hooks/useResources';
import { useAntigravityTraces } from '../hooks/useAntigravityTraces';
import CrisisMap from '../components/map/CrisisMap';
import SignalFeed from '../components/signals/SignalFeed';
import AgentTracePanel from '../components/antigravity/AgentTracePanel';
import AllocationMatrix from '../components/resources/AllocationMatrix';
import NotificationPanel from '../components/stakeholders/NotificationPanel';
import CrisisCard from '../components/crisis/CrisisCard';
import StatCard from '../components/shared/StatCard';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ShieldAlert, Truck, Sparkles, Radio, Cpu, Rss, BarChart3, Clock } from 'lucide-react';

export default function Dashboard() {
  // Bind WebSocket live operations listener
  useWebSocket();

  const { setActiveTab, connectionStatus } = useCrisisStore();
  const { crises, fetchCrises } = useCrisisData();
  const { resources, fetchResources } = useResources();
  const { traces, fetchTraces } = useAntigravityTraces();

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Initial fetch
    fetchCrises();
    fetchResources();
    fetchTraces();

    // 10s polling auto-sync fallback
    const interval = setInterval(() => {
      fetchCrises();
      fetchResources();
      fetchTraces();
    }, 10000);

    // Live EOC clock
    const clockInterval = setInterval(() => setTime(new Date()), 1000);

    return () => {
      clearInterval(interval);
      clearInterval(clockInterval);
    };
  }, [fetchCrises, fetchResources, fetchTraces]);

  const activeIncidents = crises.filter(c => c.status !== 'RETRACTED' && c.status !== 'RESOLVED');

  // Compute live counters
  const totalCrises = activeIncidents.length;
  
  // Calculate total deployed resources across active crises
  const totalDeployed = activeIncidents.reduce((sum, c) => {
    return sum + Object.values(c.resources_allocated || {}).reduce((a, b) => a + b, 0);
  }, 0);

  const chartData = [
    { hour: '08:00', load: 12 },
    { hour: '10:00', load: 24 },
    { hour: '12:00', load: 45 },
    { hour: '14:00', load: 38 },
    { hour: '16:00', load: 52 },
    { hour: '18:00', load: totalCrises * 15 || 48 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Top EOC Control Bar */}
      <header className="border-b border-slate-900 bg-slate-950 px-6 py-4 flex justify-between items-center z-40 sticky top-0 shadow-lg backdrop-blur bg-opacity-90">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emergency-critical/10 border border-emergency-critical/40 flex items-center justify-center shadow-lg">
            <Radio className="w-5 h-5 text-emergency-critical animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
              CrisisIQ Dashboard
              <span className={`w-2.5 h-2.5 rounded-full ${
                connectionStatus === 'CONNECTED' ? 'bg-emergency-normal animate-pulse' : 'bg-emergency-critical animate-ping'
              }`} />
            </h1>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">
              Karachi Emergency Operations Command Center
            </span>
          </div>
        </div>

        {/* EOC Navigation Overlays */}
        <div className="flex gap-2.5">
          <button
            onClick={() => setActiveTab('resources')}
            className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5 text-emerald-400" />
            Logistics
          </button>
          
          <button
            onClick={() => setActiveTab('signals')}
            className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5"
          >
            <Rss className="w-3.5 h-3.5 text-blue-400" />
            Signals Analysis
          </button>

          <button
            onClick={() => setActiveTab('traces')}
            className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5"
          >
            <Cpu className="w-3.5 h-3.5 text-orange-400" />
            Agents Audit
          </button>

          <div className="w-px h-8 bg-slate-850 self-center" />

          <button
            onClick={() => setActiveTab('simulate')}
            className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 border-dashed border-emergency-warning/40 hover:border-emergency-warning"
          >
            <Sparkles className="w-3.5 h-3.5 text-emergency-warning" />
            Simulations
          </button>
        </div>

        {/* Live EOC Time */}
        <div className="flex gap-4 items-center">
          <div className="text-right font-mono">
            <span className="text-slate-400 font-bold block text-sm">{time.toLocaleTimeString()}</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mt-0.5">
              17-MAY-2026 // UTC+5
            </span>
          </div>
        </div>
      </header>

      {/* Stats counter rows using StatCard */}
      <section className="px-6 pt-4 grid grid-cols-4 gap-4">
        <StatCard 
          title="Active Incidents" 
          value={totalCrises} 
          icon={<ShieldAlert className="w-5 h-5 text-emergency-critical" />} 
          subtext="LIVE STATUS CHECK"
          trendColor="text-emergency-critical"
        />
        
        <StatCard 
          title="Deployed Units" 
          value={totalDeployed} 
          icon={<Truck className="w-5 h-5 text-emergency-normal" />} 
          subtext="LOGISTICS LOAD"
          trendColor="text-emergency-normal"
        />

        <StatCard 
          title="Bilingual alerts" 
          value={totalCrises * 4 || 8} 
          icon={<Radio className="w-5 h-5 text-blue-400 animate-pulse" />} 
          subtext="CHANNELS DISPATCHED"
          trendColor="text-blue-400"
        />

        {/* Simple chart mini widget */}
        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl shadow-lg flex items-center overflow-hidden">
          <div className="flex-1">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block">Operational Load</span>
            <span className="text-lg font-bold text-slate-100 block mt-0.5">High</span>
          </div>
          <div className="w-24 h-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <Area type="monotone" dataKey="load" stroke="#f97316" fill="#f97316" fillOpacity={0.1} strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 items-stretch overflow-hidden">
        {/* Column 1: Live Signals & Agent Traces */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="flex-1 max-h-[480px]">
            <SignalFeed />
          </div>
          <div className="flex-1 max-h-[440px]">
            <AgentTracePanel />
          </div>
        </div>

        {/* Column 2: Tactical Maps & Allocations Matrix */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <div className="flex-1">
            <CrisisMap />
          </div>
          <div className="flex-1">
            <AllocationMatrix />
          </div>
        </div>

        {/* Column 3: Active Crises list & Stakeholder dispatches */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col max-h-[480px] overflow-hidden">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 mb-3 border-b border-slate-800 pb-2">
              <ShieldAlert className="w-4 h-4 text-emergency-critical animate-pulse" />
              Active Crises List
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar">
              {activeIncidents.length === 0 ? (
                <div className="text-center text-slate-500 py-10 font-mono text-xs">
                  NO ACTIVE INCIDENTS REPORTED
                </div>
              ) : (
                activeIncidents.map((crisis) => (
                  <CrisisCard key={crisis.id} crisis={crisis} />
                ))
              )}
            </div>
          </div>

          <div className="flex-1 max-h-[440px]">
            <NotificationPanel />
          </div>
        </div>
      </main>
    </div>
  );
}
