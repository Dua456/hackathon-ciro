import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AlertBanner({ message, isVisible, onClose }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-emergency-critical/20 border-b border-emergency-critical px-6 py-2.5 flex justify-between items-center text-xs font-mono text-emergency-critical z-50 relative shadow"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 animate-pulse shrink-0" />
            <span className="font-bold">EOC ALARM FLASH:</span>
            <span>{message}</span>
          </div>
          
          {onClose && (
            <button onClick={onClose} className="text-slate-400 hover:text-slate-100 transition-all p-0.5 rounded hover:bg-slate-900/50">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
