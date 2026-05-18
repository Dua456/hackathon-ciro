import React, { useState } from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, FileJson } from 'lucide-react';
import AgentStep from './AgentStep';
import TraceTimeline from './TraceTimeline';

const STAGE_LABELS = {
  signal_interpretation: { label: "1. Signal Fusion", agent: "SignalCollectorAgent" },
  confidence_scoring: { label: "2. Discrepancy Classifier", agent: "CrisisClassifierAgent" },
  priority_ranking: { label: "3. Vulnerability Forecaster", agent: "SeverityPredictorAgent" },
  resource_tradeoffs: { label: "4. Proportional Resource Allocator", agent: "ResourceAllocatorAgent" },
  action_execution: { label: "5. Bilingual Notifier", agent: "StakeholderNotifierAgent" },
  recovery: { label: "6. SLA Escalation Monitor", agent: "FalseAlarmHandlerAgent" }
};

export default function AgentTracePanel() {
  const { agentTraces } = useCrisisStore();
  const [expandedStep, setExpandedStep] = useState(null);
  const [viewJson, setViewJson] = useState(false);

  const activeTrace = agentTraces[0];

  if (!activeTrace) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-400 h-full flex flex-col items-center justify-center min-h-[300px]">
        <Cpu className="w-10 h-10 text-slate-600 mb-3 animate-pulse" />
        <h4 className="font-bold text-slate-200">No Active Antigravity Traces</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-[280px]">
          Simulate a disaster scenario or input signals to see real-time agent reasoning steps here.
        </p>
      </div>
    );
  }

  const steps = activeTrace.steps || {};

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-3.5 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-400" />
            Google Antigravity Agent Core
          </h3>
          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
            TRACE: {activeTrace.id} // STATUS: {activeTrace.status}
          </span>
        </div>
        
        <button
          onClick={() => setViewJson(!viewJson)}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all border border-slate-700"
        >
          <FileJson className="w-3.5 h-3.5 text-blue-400" />
          {viewJson ? "Show Pipeline" : "View Raw JSON"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {viewJson ? (
          /* JSON Viewer Overlay */
          <motion.div
            key="json"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-auto max-h-[360px] bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[10px] text-slate-300 scrollbar"
          >
            <pre>{JSON.stringify(activeTrace, null, 2)}</pre>
          </motion.div>
        ) : (
          /* Pipeline Visualizer */
          <motion.div
            key="pipeline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1 scrollbar"
          >
            {/* Horizontal Timeline bar */}
            <TraceTimeline steps={steps} />

            {/* Steps Nodes list */}
            <div className="space-y-2">
              {Object.entries(STAGE_LABELS).map(([key, info]) => (
                <AgentStep 
                  key={key}
                  stepKey={key}
                  step={steps[key]}
                  label={info.label}
                  agent={info.agent}
                  isExpanded={expandedStep === key}
                  onToggle={() => setExpandedStep(expandedStep === key ? null : key)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
