import React, { useState } from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Rss } from 'lucide-react';
import SignalCard from './SignalCard';

export default function SignalFeed() {
  const { signalFeed } = useCrisisStore();
  const [filter, setFilter] = useState('ALL');

  const filteredSignals = signalFeed.filter((sig) => {
    if (filter === 'ALL') return true;
    return sig.source === filter;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full">
      {/* Header controls */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
          <Rss className="w-4 h-4 text-orange-400 animate-pulse" />
          Live Signals Inflow
        </h3>
        
        <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          {['ALL', 'SOCIAL_MEDIA', 'EMERGENCY_CALL', 'WEATHER_SENSOR'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition-all ${
                filter === type 
                  ? 'bg-slate-800 text-slate-100 border border-slate-700/50' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {type === 'ALL' ? 'ALL' : type.split('_')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Signals scroll flow */}
      <div className="flex-1 overflow-y-auto max-h-[380px] space-y-2.5 pr-1 scrollbar">
        <AnimatePresence initial={false}>
          {filteredSignals.length === 0 ? (
            <div className="text-center text-slate-500 py-10 font-mono text-xs">
              NO ACTIVE SIGNALS RECEIVED
            </div>
          ) : (
            filteredSignals.map((signal) => (
              <motion.div
                key={signal.id}
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 30, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <SignalCard signal={signal} />
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
