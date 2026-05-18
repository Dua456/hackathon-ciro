import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const PIPELINE_STAGES = [
  { key: "signal_interpretation", label: "Fusion" },
  { key: "confidence_scoring", label: "Credibility" },
  { key: "priority_ranking", label: "Forecast" },
  { key: "resource_tradeoffs", label: "Allocation" },
  { key: "action_execution", label: "Alerts" },
  { key: "recovery", label: "Escalation" }
];

export default function TraceTimeline({ steps }) {
  return (
    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 flex items-center justify-between gap-1 overflow-x-auto scrollbar">
      {PIPELINE_STAGES.map((stage, idx) => {
        const step = steps[stage.key];
        const isCompleted = step && step.status === 'COMPLETED';
        const isLast = idx === PIPELINE_STAGES.length - 1;

        return (
          <React.Fragment key={stage.key}>
            {/* Stage indicator node */}
            <div className="flex items-center gap-1.5 font-mono text-[9px] shrink-0">
              <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border font-bold ${
                isCompleted 
                  ? 'bg-emergency-normal/10 border-emergency-normal text-emergency-normal' 
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}>
                {isCompleted ? <CheckCircle2 className="w-2.5 h-2.5" /> : idx + 1}
              </div>
              <span className={isCompleted ? 'text-slate-200 font-semibold' : 'text-slate-500'}>
                {stage.label}
              </span>
            </div>
            
            {/* Connector arrow */}
            {!isLast && <ArrowRight className="w-3 h-3 text-slate-700 shrink-0" />}
          </React.Fragment>
        );
      })}
    </div>
  );
}
