import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minimize2, Play } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';

export const PresentationMode: React.FC = () => {
  const presentationMode = useGameStore((s) => s.presentationMode);
  const togglePresentationMode = useGameStore((s) => s.togglePresentationMode);
  const runSearch = useGameStore((s) => s.runSearch);
  const worldId = useGameStore((s) => s.worldId);
  const world = getWorldById(worldId);

  return (
    <AnimatePresence>
      {presentationMode && (
        <motion.div
          data-testid="presentation-controls"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="pointer-events-auto fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/85 p-2 shadow-2xl backdrop-blur-md"
        >
          <button
            type="button"
            onClick={runSearch}
            style={{ backgroundColor: world.accent }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-slate-950"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Run UCS
          </button>
          <button
            type="button"
            data-testid="exit-presentation-btn"
            onClick={() => togglePresentationMode(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Focus
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

