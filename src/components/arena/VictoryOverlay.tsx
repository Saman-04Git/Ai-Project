import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, ArrowRight, RotateCcw, Trophy, X } from 'lucide-react';
import { TEST_CASES } from '../../algorithms/testCases';
import { getHeroById } from '../../characters';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';
import { MagneticButton } from '../common/MagneticButton';
import { SpritePreview } from '../common/SpritePreview';

export const VictoryOverlay: React.FC = () => {
  const victoryModalOpen = useGameStore((s) => s.victoryModalOpen);
  const setVictoryModalOpen = useGameStore((s) => s.setVictoryModalOpen);
  const executionResult = useGameStore((s) => s.executionResult);
  const bfsComparison = useGameStore((s) => s.bfsComparison);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const heroId = useGameStore((s) => s.heroId);
  const worldId = useGameStore((s) => s.worldId);
  const scenarioIndex = useGameStore((s) => s.scenarioIndex);
  const loadScenario = useGameStore((s) => s.loadScenario);
  const play = useGameStore((s) => s.play);

  const world = getWorldById(worldId);
  const hero = getHeroById(heroId);

  const isDone =
    victoryModalOpen &&
    executionResult !== null &&
    snapshots.length > 0 &&
    snapshotIndex >= snapshots.length - 1;

  const isError = Boolean(executionResult?.error);
  const savings =
    !isError &&
    bfsComparison.cost !== null &&
    executionResult?.cost !== null &&
    executionResult?.cost !== undefined &&
    bfsComparison.cost > executionResult.cost
      ? bfsComparison.cost - executionResult.cost
      : null;

  const handleNextScenario = () => {
    const nextIdx =
      scenarioIndex === null ? 0 : (scenarioIndex + 1) % TEST_CASES.length;
    loadScenario(nextIdx);
  };

  return (
    <AnimatePresence>
      {isDone && executionResult && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          onClick={() => setVictoryModalOpen(false)}
        >
          <motion.div
            data-testid="victory-overlay"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'rgba(10, 15, 32, 0.94)',
              borderColor: isError ? '#fb7185' : world.accent,
            }}
            className="relative w-full max-w-md rounded-3xl border-2 p-6 text-white shadow-2xl"
          >
            <button
              type="button"
              data-testid="close-victory-btn"
              onClick={() => setVictoryModalOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Inspect arena"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/90">
                <SpritePreview
                  heroId={heroId}
                  clip={isError ? 'failure' : 'celebrate'}
                  size={74}
                />
              </div>

              <div>
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest"
                  style={{
                    backgroundColor: isError ? '#881337' : `${world.accent}25`,
                    color: isError ? '#fecdd3' : world.accent,
                  }}
                >
                  {isError ? (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      Route Blocked
                    </>
                  ) : (
                    <>
                      <Trophy className="h-3 w-3" />
                      {world.victoryTitle}
                    </>
                  )}
                </div>
                <h2 className="mt-1.5 text-xl font-black text-white">
                  {isError ? 'Search Halted' : `${hero.name} Reached Goal!`}
                </h2>
                <p className="text-xs text-slate-300">
                  {isError
                    ? executionResult.error
                    : `World: ${world.name} · Optimal UCS Path`}
                </p>
              </div>
            </div>

            {!isError && executionResult.path && (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 p-3">
                  {executionResult.path.map((node, i) => (
                    <React.Fragment key={`${node}-${i}`}>
                      <span
                        className="rounded-lg px-2.5 py-1 text-xs font-black text-slate-950"
                        style={{ backgroundColor: world.accent }}
                      >
                        {node}
                      </span>
                      {i < executionResult.path!.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Min Cost
                    </div>
                    <div className="mt-0.5 text-lg font-black text-emerald-300">
                      {executionResult.cost}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Edges
                    </div>
                    <div className="mt-0.5 text-lg font-black text-cyan-300">
                      {executionResult.path.length - 1}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Expanded
                    </div>
                    <div className="mt-0.5 text-lg font-black text-amber-300">
                      {executionResult.expandedCount}
                    </div>
                  </div>
                </div>

                {savings !== null && (
                  <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-center text-xs font-semibold text-emerald-200">
                    Saved <strong>{savings}</strong> cost units compared to unweighted BFS!
                  </div>
                )}
              </>
            )}

            <div className="mt-5 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setVictoryModalOpen(false);
                  play();
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>

              <MagneticButton
                onClick={handleNextScenario}
                style={{ backgroundColor: world.accent }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-black text-slate-950"
              >
                <span>Next Quest</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

