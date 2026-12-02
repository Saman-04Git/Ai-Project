import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronLeft, Compass, SlidersHorizontal } from 'lucide-react';
import { TEST_CASES } from '../../algorithms/testCases';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';
import { GraphEditor } from '../graph/GraphEditor';

export const MissionJournal: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const missionOpen = useGameStore((s) => s.missionOpen);
  const setMissionOpen = useGameStore((s) => s.setMissionOpen);
  const editorOpen = useGameStore((s) => s.editorOpen);
  const setEditorOpen = useGameStore((s) => s.setEditorOpen);
  const scenarioIndex = useGameStore((s) => s.scenarioIndex);
  const loadScenario = useGameStore((s) => s.loadScenario);
  const nodes = useGameStore((s) => s.nodes);
  const source = useGameStore((s) => s.source);
  const destination = useGameStore((s) => s.destination);
  const setSource = useGameStore((s) => s.setSource);
  const setDestination = useGameStore((s) => s.setDestination);
  const isPlaying = useGameStore((s) => s.isPlaying);

  const world = getWorldById(worldId);

  return (
    <div className="pointer-events-none fixed top-16 left-4 z-20 flex items-start">
      <AnimatePresence mode="wait">
        {missionOpen ? (
          <motion.aside
            key="mission-drawer"
            data-testid="mission-journal"
            initial={{ opacity: 0, x: -24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
              color: world.textColor,
            }}
            className="pointer-events-auto w-60 max-h-[calc(100vh-12rem)] overflow-y-auto rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4" style={{ color: world.accent }} />
                <h2 className="text-xs font-black uppercase tracking-wider">
                  Mission Journal
                </h2>
              </div>
              <button
                type="button"
                data-testid="collapse-mission-btn"
                onClick={() => setMissionOpen(false)}
                className="rounded-lg p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
                title="Collapse Mission Journal"
                aria-label="Collapse Mission Journal"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Quest Scenario
                </label>
                <select
                  data-testid="scenario-select"
                  disabled={isPlaying}
                  value={scenarioIndex === null ? '' : String(scenarioIndex)}
                  onChange={(e) => {
                    if (e.target.value !== '') loadScenario(Number(e.target.value));
                  }}
                  className="h-8 w-full rounded-lg border border-white/15 bg-slate-950/75 px-2 text-xs text-white"
                >
                  <option value="">Custom Graph</option>
                  {TEST_CASES.map((sc, idx) => (
                    <option key={sc.id} value={String(idx)}>
                      {sc.name}
                    </option>
                  ))}
                </select>
                {scenarioIndex !== null && TEST_CASES[scenarioIndex] && (
                  <p className="mt-1 text-[10px] leading-snug opacity-75">
                    {TEST_CASES[scenarioIndex].description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                    Start
                  </label>
                  <select
                    data-testid="source-select"
                    disabled={isPlaying}
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="h-8 w-full rounded-lg border border-white/15 bg-slate-950/75 px-2 text-xs font-bold text-cyan-200"
                  >
                    {nodes.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                    Goal
                  </label>
                  <select
                    data-testid="destination-select"
                    disabled={isPlaying}
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="h-8 w-full rounded-lg border border-white/15 bg-slate-950/75 px-2 text-xs font-bold text-rose-200"
                  >
                    {nodes.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Expandable Graph Editor */}
              <div className="rounded-xl border border-white/10 bg-slate-950/40 p-2.5">
                <button
                  type="button"
                  data-testid="toggle-editor-btn"
                  onClick={() => setEditorOpen(!editorOpen)}
                  className="flex w-full items-center justify-between text-[11px] font-bold"
                >
                  <span className="flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: world.accent }} />
                    Graph Editor
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      editorOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {editorOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <GraphEditor />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.aside>
        ) : (
          <motion.button
            key="mission-pill"
            data-testid="expand-mission-btn"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            onClick={() => setMissionOpen(true)}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:brightness-110"
          >
            <Compass className="h-4 w-4" style={{ color: world.accent }} />
            <span>Mission</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

