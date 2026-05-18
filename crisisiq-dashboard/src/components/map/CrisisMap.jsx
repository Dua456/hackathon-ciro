import React, { useState } from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { MapPin, Shield, Compass, Eye, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CrisisMarker from './CrisisMarker';
import AffectedZoneOverlay from './AffectedZoneOverlay';
import { DISPATCH_HUB, KARACHI_ZONES } from '../../utils/constants';

export default function CrisisMap() {
  const { activeCrises, selectedCrisisId, setSelectedCrisisId } = useCrisisStore();
  const [trafficLayer, setTrafficLayer] = useState(true);
  const [satelliteView, setSatelliteView] = useState(false);

  // Map latitude/longitude to local SVG grid coordinates
  const mapCoords = (lat, lng) => {
    const latMin = 24.80;
    const latMax = 24.95;
    const lngMin = 66.95;
    const lngMax = 67.15;

    const x = ((lng - lngMin) / (lngMax - lngMin)) * 500;
    const y = 400 - (((lat - latMin) / (latMax - latMin)) * 400); 
    
    return { x: Math.max(20, Math.min(480, x)), y: Math.max(20, Math.min(380, y)) };
  };

  const selectedCrisis = activeCrises.find(c => c.id === selectedCrisisId);

  return (
    <div className="relative w-full h-[480px] bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
      {/* Map Header Controls */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <button 
            onClick={() => setTrafficLayer(!trafficLayer)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              trafficLayer 
                ? 'bg-emergency-normal/20 border-emergency-normal text-emergency-normal' 
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            {trafficLayer ? "Traffic Active" : "Traffic Offline"}
          </button>
          <button 
            onClick={() => setSatelliteView(!satelliteView)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              satelliteView 
                ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {satelliteView ? "Tactical Overlay" : "Standard Map"}
          </button>
        </div>
        
        <div className="bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-mono text-slate-400 pointer-events-auto flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-slate-500 animate-spin" style={{ animationDuration: '8s' }} />
          <span>KARACHI HQ // EOC_TACTICAL_VIEW</span>
        </div>
      </div>

      {/* SVG Canvas Map Overlay */}
      <div className="flex-1 w-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.5),rgba(2,6,23,0.95))]" />
        
        <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Highways */}
          {trafficLayer && (
            <>
              <path d="M 30,150 Q 150,160 250,180 T 450,220" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.4" strokeDasharray="3,3" />
              <path d="M 120,380 L 180,260 L 250,180 L 300,120" fill="none" stroke="#22c55e" strokeWidth="1.5" opacity="0.3" />
              <path d="M 50,250 L 180,260 L 380,240" fill="none" stroke="#eab308" strokeWidth="1.2" opacity="0.4" />
            </>
          )}

          {/* Render Active Dispatch paths */}
          {activeCrises.map((crisis) => {
            if (crisis.status === 'RETRACTED' || crisis.status === 'RESOLVED') return null;
            const target = mapCoords(crisis.lat, crisis.lng);
            const isSelected = crisis.id === selectedCrisisId;
            
            return (
              <g key={`path-${crisis.id}`}>
                <path
                  d={`M ${DISPATCH_HUB.x},${DISPATCH_HUB.y} L ${target.x},${target.y}`}
                  fill="none"
                  stroke={isSelected ? "#f97316" : "#3b82f6"}
                  strokeWidth={isSelected ? 2 : 1.2}
                  strokeDasharray="5,5"
                  opacity={isSelected ? 0.9 : 0.4}
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="50;0"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </path>
              </g>
            );
          })}
        </svg>

        {/* Karachi Landmark Anchors */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div 
            className="absolute flex flex-col items-center pointer-events-auto"
            style={{ left: `${DISPATCH_HUB.x - 12}px`, top: `${DISPATCH_HUB.y - 12}px` }}
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute w-8 h-8 rounded-full bg-emergency-normal/20 animate-pulse-slow" />
              <div className="w-5 h-5 rounded-full bg-emergency-normal border-2 border-slate-900 flex items-center justify-center shadow-lg">
                <Shield className="w-3 h-3 text-slate-950 font-bold" />
              </div>
            </div>
            <span className="text-[8px] font-bold text-emergency-normal mt-1 bg-slate-950/80 px-1 py-0.5 rounded border border-emergency-normal/20">
              CIVIC_HUB
            </span>
          </div>

          {KARACHI_ZONES.map((zone) => (
            <div
              key={zone.name}
              className="absolute flex items-center gap-1 opacity-45 hover:opacity-100 transition-opacity"
              style={{ left: `${zone.x}px`, top: `${zone.y}px` }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              <span className="text-[9px] font-mono text-slate-400">{zone.name}</span>
            </div>
          ))}
        </div>

        {/* Dynamic Markers using Subcomponents */}
        <div className="absolute inset-0 z-10">
          {activeCrises.map((crisis) => {
            if (crisis.status === 'RETRACTED' || crisis.status === 'RESOLVED') return null;
            const target = mapCoords(crisis.lat, crisis.lng);
            const isSelected = crisis.id === selectedCrisisId;
            
            return (
              <React.Fragment key={crisis.id}>
                {/* Zone Radius Overlay */}
                <AffectedZoneOverlay crisis={crisis} position={target} />
                
                {/* Coordinate Marker */}
                <CrisisMarker 
                  crisis={crisis} 
                  position={target} 
                  isSelected={isSelected} 
                  onClick={() => setSelectedCrisisId(crisis.id)} 
                />
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Info Card Drawer overlay */}
      <AnimatePresence>
        {selectedCrisis && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="absolute bottom-4 left-4 right-4 z-30 bg-slate-900/95 border border-slate-800 p-3.5 rounded-xl shadow-2xl backdrop-blur flex justify-between items-center"
          >
            <div className="flex gap-3 items-center">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold ${
                selectedCrisis.crisis_type === 'FLOOD' ? 'bg-blue-500/20 text-blue-400' :
                selectedCrisis.crisis_type === 'HEATWAVE' ? 'bg-orange-500/20 text-orange-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {selectedCrisis.crisis_type === 'FLOOD' ? '🌊' :
                 selectedCrisis.crisis_type === 'HEATWAVE' ? '🔥' :
                 selectedCrisis.crisis_type === 'POWER_OUTAGE' ? '⚡' : '⚠️'}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  {selectedCrisis.crisis_type} incident reported
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                    selectedCrisis.status === 'CONFIRMED' ? 'bg-emergency-critical/20 text-emergency-critical' :
                    selectedCrisis.status === 'PROBABLE' ? 'bg-emergency-stretched/20 text-emergency-stretched' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {selectedCrisis.status}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {selectedCrisis.location_name} Area // ({selectedCrisis.lat.toFixed(4)}, {selectedCrisis.lng.toFixed(4)})
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="text-right">
                <span className="block text-[10px] text-slate-500 font-mono">PRIORITY SCORE</span>
                <span className="text-sm font-bold font-mono text-emergency-stretched">
                  {((selectedCrisis.severity * 0.7) + (selectedCrisis.confidence * 0.3)).toFixed(2)}
                </span>
              </div>
              <div className="w-px h-8 bg-slate-800" />
              <button
                onClick={() => setSelectedCrisisId(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-lg text-[10px] transition-all"
              >
                Close View
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
