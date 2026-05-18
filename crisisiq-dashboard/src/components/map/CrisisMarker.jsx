import React from 'react';
import { CRISIS_TYPES } from '../../utils/constants';

export default function CrisisMarker({ crisis, position, isSelected, onClick }) {
  const meta = CRISIS_TYPES[crisis.crisis_type] || { icon: "⚠️", color: "bg-red-500" };
  
  // Choose color based on severity
  let baseColor = 'bg-emergency-critical border-emergency-critical';
  let pulseColor = 'bg-emergency-critical/20';
  if (crisis.crisis_type === 'HEATWAVE') {
    baseColor = 'bg-emergency-stretched border-emergency-stretched';
    pulseColor = 'bg-emergency-stretched/20';
  } else if (crisis.crisis_type === 'POWER_OUTAGE') {
    baseColor = 'bg-emergency-warning border-emergency-warning';
    pulseColor = 'bg-emergency-warning/20';
  }

  return (
    <div
      onClick={onClick}
      className="absolute cursor-pointer transition-all duration-300 pointer-events-auto"
      style={{
        left: `${position.x - 16}px`,
        top: `${position.y - 16}px`,
        transform: isSelected ? 'scale(1.2)' : 'scale(1)',
        zIndex: isSelected ? 50 : 20
      }}
    >
      {/* Pulse Animations */}
      <div className={`absolute w-8 h-8 rounded-full animate-pulse-fast ${pulseColor} opacity-70`} />
      <div className={`absolute w-8 h-8 rounded-full animate-ping-slow ${pulseColor} opacity-30`} />
      
      {/* Marker Center */}
      <div className={`relative w-8 h-8 rounded-full border-2 border-slate-950 flex items-center justify-center shadow-2xl ${baseColor}`}>
        <span className="text-xs">{meta.icon}</span>
      </div>
    </div>
  );
}
