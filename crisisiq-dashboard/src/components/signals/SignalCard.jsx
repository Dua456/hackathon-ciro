import React from 'react';
import CredibilityBadge from './CredibilityBadge';
import { Globe, Phone, CloudRain, Rss, AlertTriangle } from 'lucide-react';

export default function SignalCard({ signal }) {
  const isSuspicious = signal.credibility_score < 0.50;
  const hasConflict = signal.urgency_level >= 8 && signal.credibility_score < 0.60;

  const getSourceIcon = (source) => {
    switch (source) {
      case 'SOCIAL_MEDIA':
        return <Globe className="w-3.5 h-3.5 text-blue-400" />;
      case 'EMERGENCY_CALL':
        return <Phone className="w-3.5 h-3.5 text-emerald-400" />;
      case 'WEATHER_SENSOR':
        return <CloudRain className="w-3.5 h-3.5 text-cyan-400" />;
      default:
        return <Rss className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className={`p-3 rounded-lg border transition-all ${
      hasConflict
        ? 'bg-emergency-warning/10 border-emergency-warning/40 shadow-[0_0_12px_rgba(234,179,8,0.05)]'
        : isSuspicious
        ? 'bg-slate-950/70 border-slate-800/80 grayscale'
        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
    }`}>
      {/* Header source row */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[8px] font-mono text-slate-300">
          {getSourceIcon(signal.source)}
          <span>{signal.source}</span>
        </div>

        <div className="flex items-center gap-1">
          {hasConflict && (
            <span className="bg-emergency-warning text-slate-950 px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded flex items-center gap-0.5">
              <AlertTriangle className="w-2.5 h-2.5" />
              CONFLICT
            </span>
          )}
          <span className="text-[9px] font-mono text-slate-500">
            {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Main post contents */}
      <p className="text-[11px] text-slate-300 mt-2 leading-relaxed font-sans">
        {signal.content}
      </p>

      {/* Footer meta info row */}
      <div className="mt-2.5 flex justify-between items-center border-t border-slate-900 pt-2 text-[9px] font-mono">
        <div className="text-slate-500">
          ZONE: <span className="text-slate-300 font-semibold">{signal.neighborhood || "KARACHI"}</span>
        </div>
        
        {/* Credibility Score badge */}
        <CredibilityBadge score={signal.credibility_score} />
      </div>
    </div>
  );
}
