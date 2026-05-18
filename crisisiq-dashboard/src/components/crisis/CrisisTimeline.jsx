import React from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { Clock, ShieldCheck, HelpCircle, Ban, RefreshCw } from 'lucide-react';

export default function CrisisTimeline({ crisis }) {
  // Generate timeline history blocks based on crisis state parameters
  const steps = [
    { title: "Crisis Signal Fused", desc: "Citizen reports, weather inputs, and road traffic logs compiled by fusing engine.", status: "COMPLETED", icon: <Clock className="w-3.5 h-3.5 text-emerald-400" /> },
    { title: "AI Classification Score", desc: `Incident categorized as ${crisis.crisis_type} with confidence ${Math.round(crisis.confidence * 100)}%.`, status: "COMPLETED", icon: <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> },
    { title: "EOC Operations Verify", desc: crisis.verification_notes || "Awaiting dispatcher verified review or field inspections reports.", status: crisis.status !== 'UNVERIFIED' ? "COMPLETED" : "PENDING", icon: crisis.status === 'RETRACTED' ? <Ban className="w-3.5 h-3.5 text-emergency-critical" /> : <ShieldCheck className={`w-3.5 h-3.5 ${crisis.status !== 'UNVERIFIED' ? 'text-emerald-400' : 'text-slate-500'}`} /> },
  ];

  return (
    <div className="flex flex-col gap-3 font-mono text-[10px] text-slate-300">
      <h5 className="font-bold text-slate-500 uppercase border-b border-slate-900 pb-1">Crisis Evolution Log</h5>
      
      <div className="relative pl-4 border-l border-slate-800 space-y-4">
        {steps.map((st, idx) => (
          <div key={idx} className="relative">
            {/* Timeline node */}
            <div className="absolute -left-[23px] top-0.5 bg-slate-950 p-0.5 rounded-full border border-slate-800 flex items-center justify-center">
              {st.icon}
            </div>
            
            <div className={st.status === 'PENDING' ? 'opacity-40' : ''}>
              <span className="block font-bold text-slate-200">{st.title}</span>
              <p className="text-[9px] text-slate-500 mt-0.5 font-sans leading-relaxed">{st.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
