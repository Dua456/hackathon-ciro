import React from 'react';

export default function AffectedZoneOverlay({ crisis, position }) {
  if (crisis.status === 'RETRACTED' || crisis.status === 'RESOLVED') return null;

  // Render a responsive, style-mapped radius circle around the crisis coordinate
  const radiusPx = Math.max(40, crisis.affected_radius_km * 25);
  
  let circleStyles = 'border-red-500/40 bg-red-500/5';
  if (crisis.crisis_type === 'FLOOD') {
    circleStyles = 'border-blue-500/40 bg-blue-500/5';
  } else if (crisis.crisis_type === 'HEATWAVE') {
    circleStyles = 'border-orange-500/40 bg-orange-500/5';
  } else if (crisis.crisis_type === 'POWER_OUTAGE') {
    circleStyles = 'border-amber-500/40 bg-amber-500/5';
  }

  return (
    <div 
      className={`absolute rounded-full border border-dashed transition-all -translate-x-1/2 -translate-y-1/2 pointer-events-none ${circleStyles}`}
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        width: `${radiusPx}px`, 
        height: `${radiusPx}px` 
      }}
    />
  );
}
