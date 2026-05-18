import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp, Terminal } from 'lucide-react';

export default function AgentStep({ stepKey, step, label, agent, isExpanded, onToggle }) {
  const isCompleted = step && step.status === 'COMPLETED';
  const isFailed = step && step.status === 'FAILED';

  return (
    <div 
      className={`border rounded-lg transition-all ${
        isExpanded 
          ? 'bg-slate-950/80 border-slate-700' 
          : 'bg-slate-950/30 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Header bar */}
      <div 
        onClick={onToggle}
        className="p-3 flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-3">
          {isCompleted ? (
            <CheckCircle2 className="w-4 h-4 text-emergency-normal shrink-0" />
          ) : isFailed ? (
            <XCircle className="w-4 h-4 text-emergency-critical shrink-0" />
          ) : (
            <div className="w-4 h-4 rounded-full border-2 border-slate-700 border-t-emerald-400 animate-spin shrink-0" />
          )}
          
          <div>
            <span className="text-xs font-bold text-slate-200 block">{label}</span>
            <span className="text-[9px] font-mono text-slate-500 block">{agent}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right font-mono text-[9px] text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>0.12s</span>
          </div>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
        </div>
      </div>

      {/* Collapsible Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-800"
          >
            <div className="p-3 space-y-2.5 text-xs text-slate-300">
              <div className="bg-slate-900/50 p-2.5 rounded border border-slate-800 flex gap-2">
                <Terminal className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[9px] text-slate-500 font-bold uppercase">Agent Reasoning Log</span>
                  <p className="text-[11px] leading-relaxed text-slate-300 mt-1">
                    {step?.reasoning || "Simulating multi-agent core tools execution logs..."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="bg-slate-900/30 p-2 rounded border border-slate-800/60">
                  <span className="text-slate-500 block font-semibold mb-1">INPUT SUMMARY</span>
                  <pre className="text-slate-400 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(step?.inputs || {}, null, 1)}
                  </pre>
                </div>
                <div className="bg-slate-900/30 p-2 rounded border border-slate-800/60">
                  <span className="text-slate-500 block font-semibold mb-1">OUTPUT DATA</span>
                  <pre className="text-slate-400 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(step?.outputs || {}, null, 1)}
                  </pre>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
