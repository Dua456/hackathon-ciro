import React from 'react';
import { useCrisisStore } from '../../store/crisisStore';
import { Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import MessageCard from './MessageCard';

export default function NotificationPanel() {
  const { agentTraces } = useCrisisStore();
  
  const latestTrace = agentTraces[0];
  const notificationStep = latestTrace?.steps?.action_execution;
  const notifications = notificationStep?.outputs || {};

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-emerald-400 animate-bounce" />
            Stakeholder Dispatches
          </h3>
          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
            Automated Bilingual Multi-Channel Notifications
          </span>
        </div>
      </div>

      {Object.keys(notifications).length === 0 ? (
        <div className="text-center text-slate-500 py-10 font-mono text-xs border border-dashed border-slate-800 rounded-lg bg-slate-950/30 flex-1 flex flex-col items-center justify-center">
          NO DISPATCHES TRANSMITTED
          <span className="text-[9px] text-slate-600 mt-1 max-w-[200px]">
            Drafts will trigger automatically during crisis detection pipeline runs.
          </span>
        </div>
      ) : (
        /* Notification list */
        <div className="flex-1 overflow-y-auto max-h-[380px] space-y-2.5 pr-1 scrollbar">
          {Object.entries(notifications).map(([recipient, data]) => (
            <motion.div
              key={recipient}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <MessageCard recipient={recipient} messageData={data} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
