import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ScrollText, Trash2 } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';

export const AdventureJournal: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const adventureOpen = useGameStore((s) => s.adventureOpen);
  const setAdventureOpen = useGameStore((s) => s.setAdventureOpen);
  const logs = useGameStore((s) => s.logs);
  const clearLogs = useGameStore((s) => s.clearLogs);

  const world = getWorldById(worldId);

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-20 flex flex-col items-start">
      <AnimatePresence mode="wait">
        {adventureOpen ? (
          <motion.div
            key="journal-expanded"
            data-testid="adventure-journal-open"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
              color: world.textColor,
            }}
            className="pointer-events-auto w-72 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <ScrollText className="h-4 w-4" style={{ color: world.accent }} />
                <span className="text-xs font-black uppercase tracking-wider">
                  Adventure Journal
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearLogs}
                  title="Clear logs"
                  aria-label="Clear logs"
                  className="rounded-lg p-1 opacity-65 transition hover:bg-white/10 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="collapse-journal-btn"
                  onClick={() => setAdventureOpen(false)}
                  title="Minimize Journal"
                  aria-label="Minimize Journal"
                  className="rounded-lg p-1 opacity-75 transition hover:bg-white/10 hover:opacity-100"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            <ol className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-[11px]">
              {logs.length === 0 ? (
                <li className="py-3 text-center text-slate-400">
                  Run UCS to chronicle every expansion & relaxation step.
                </li>
              ) : (
                logs.map((entry, idx) => (
                  <motion.li
                    key={`${idx}-${entry.slice(0, 12)}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2 rounded-lg border border-white/5 bg-slate-950/50 px-2.5 py-1.5 leading-snug text-slate-200"
                  >
                    <span
                      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-black text-slate-950"
                      style={{ backgroundColor: world.accent }}
                    >
                      {idx + 1}
                    </span>
                    <span>{entry}</span>
                  </motion.li>
                ))
              )}
            </ol>
          </motion.div>
        ) : (
          <motion.button
            key="journal-pill"
            data-testid="expand-journal-btn"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => setAdventureOpen(true)}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:brightness-110"
          >
            <ScrollText className="h-4 w-4" style={{ color: world.accent }} />
            <span>Journal</span>
            {logs.length > 0 && (
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-black text-slate-950"
                style={{ backgroundColor: world.accent }}
              >
                {logs.length}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

