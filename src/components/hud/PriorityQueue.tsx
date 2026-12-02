import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { QueueEntry } from '../../types';

interface PriorityQueueProps {
  entries: QueueEntry[];
  accent: string;
}

export const PriorityQueue: React.FC<PriorityQueueProps> = ({ entries, accent }) => {
  return (
    <div
      data-testid="priority-queue-list"
      className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-slate-950/60 p-2"
    >
      {entries.length === 0 ? (
        <div className="flex items-center justify-between px-2 py-1.5 text-[11px] text-slate-400">
          <span>Queue empty</span>
          <span>—</span>
        </div>
      ) : (
        <AnimatePresence initial={false}>
          {entries.map((entry, idx) => (
            <motion.div
              layout
              key={`${entry.node}-${entry.cost}-${idx}`}
              initial={{ opacity: 0, x: 14, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -14, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-2.5 py-1.5 text-xs"
              style={
                idx === 0
                  ? { borderColor: `${accent}66`, backgroundColor: `${accent}18` }
                  : undefined
              }
            >
              <span className="flex items-center gap-2 font-bold text-white">
                {idx === 0 && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                    title="Next minimum-cost node"
                  />
                )}
                {entry.node}
              </span>
              <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                {entry.cost}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
};

