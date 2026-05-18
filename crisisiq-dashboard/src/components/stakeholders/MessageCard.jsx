import React from 'react';
import { Send, CheckCircle, Heart, Shield, Globe, Landmark } from 'lucide-react';

const AGENCY_META = {
  HOSPITALS: { label: "Hospitals Network", icon: <Heart className="w-4 h-4 text-rose-400" />, bg: "bg-rose-500/10 border-rose-500/20" },
  EMERGENCY_SERVICES: { label: "Fire & Rescue Stations", icon: <Shield className="w-4 h-4 text-emerald-400" />, bg: "bg-emerald-500/10 border-emerald-500/20" },
  PUBLIC: { label: "Public Broadcast (Urdu + English)", icon: <Globe className="w-4 h-4 text-blue-400" />, bg: "bg-blue-500/10 border-blue-500/20" },
  UTILITIES: { label: "Electric & Water Utilities", icon: <Landmark className="w-4 h-4 text-amber-400" />, bg: "bg-amber-500/10 border-amber-500/20" }
};

export default function MessageCard({ recipient, messageData }) {
  const meta = AGENCY_META[recipient] || {
    label: recipient,
    icon: <Send className="w-4 h-4 text-slate-400" />,
    bg: "bg-slate-950 border-slate-800"
  };

  return (
    <div className={`p-3.5 rounded-lg border flex flex-col gap-2.5 ${meta.bg}`}>
      {/* Title bar */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-xs text-slate-200">
          {meta.icon}
          <span>{meta.label}</span>
        </div>
        
        <div className="flex items-center gap-1.5 text-[9px] font-mono text-emergency-normal">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>TRANSMITTED</span>
        </div>
      </div>

      {/* Message drafts */}
      <div className="space-y-2 text-xs">
        <div className="bg-slate-950/60 p-2 rounded border border-slate-800/40">
          <span className="text-[8px] text-slate-500 font-bold block mb-0.5 uppercase">English Channel</span>
          <p className="text-[11px] leading-relaxed text-slate-300">
            {messageData.en || messageData.content || "Drafting emergency alerts..."}
          </p>
        </div>
        
        {messageData.ur && (
          <div className="bg-slate-950/60 p-2 rounded border border-slate-800/40 text-right">
            <span className="text-[8px] text-slate-500 font-bold block mb-0.5 uppercase text-left">Urdu Channel // اردو چینل</span>
            <p className="text-[12px] leading-relaxed text-emerald-400 font-semibold" dir="rtl">
              {messageData.ur}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
