import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Cpu } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import type { InspectorTab } from '../../types';
import { getWorldById } from '../../worlds';
import { AlgorithmComparison } from './AlgorithmComparison';
import { PriorityQueue } from './PriorityQueue';

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: 'queue', label: 'Queue' },
  { id: 'costs', label: 'Costs' },
  { id: 'compare', label: 'BFS vs UCS' },
];

export const SearchInspector: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const inspectorOpen = useGameStore((s) => s.inspectorOpen);
  const setInspectorOpen = useGameStore((s) => s.setInspectorOpen);
  const inspectorTab = useGameStore((s) => s.inspectorTab);
  const setInspectorTab = useGameStore((s) => s.setInspectorTab);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const executionResult = useGameStore((s) => s.executionResult);

  const world = getWorldById(worldId);
  const snapshot = snapshotIndex >= 0 ? snapshots[snapshotIndex] ?? null : null;
  const isFinished =
    executionResult !== null && snapshotIndex >= snapshots.length - 1;

  return (
    <div className="pointer-events-none fixed top-16 right-4 z-20 flex items-start">
      <AnimatePresence mode="wait">
        {inspectorOpen ? (
          <motion.aside
            key="inspector-drawer"
            data-testid="search-inspector"
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
              color: world.textColor,
            }}
            className="pointer-events-auto w-64 max-h-[calc(100vh-12rem)] overflow-y-auto rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4" style={{ color: world.accent }} />
                <h2 className="text-xs font-black uppercase tracking-wider">
                  Search Inspector
                </h2>
              </div>
              <button
                type="button"
                data-testid="collapse-inspector-btn"
                onClick={() => setInspectorOpen(false)}
                className="rounded-lg p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
                title="Collapse Search Inspector"
                aria-label="Collapse Search Inspector"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Animated Tabs */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-950/60 p-1">
              {TABS.map((tab) => {
                const active = inspectorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`inspector-tab-${tab.id}`}
                    onClick={() => setInspectorTab(tab.id)}
                    className={`relative rounded-lg py-1.5 text-[10.5px] font-bold transition ${
                      active ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="inspector-active-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        style={{ backgroundColor: world.accent }}
                        className="absolute inset-0 rounded-lg"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="mt-3">
              {inspectorTab === 'queue' && (
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider opacity-75">
                      <span>Priority Queue</span>
                      <span>{snapshot?.priorityQueue.length ?? 0} items</span>
                    </div>
                    <PriorityQueue
                      entries={snapshot?.priorityQueue ?? []}
                      accent={world.accent}
                    />
                  </div>

                  <div>
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-75">
                      Current Node
                    </div>
                    <div
                      data-testid="current-node-badge"
                      className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs font-bold text-cyan-200"
                    >
                      {snapshot?.current
                        ? `${snapshot.current} · cumulative cost ${snapshot.currentCost}`
                        : 'Waiting to run'}
                    </div>
                  </div>
                </div>
              )}

              {inspectorTab === 'costs' && (
                <div className="max-h-56 overflow-y-auto rounded-xl border border-white/10 bg-slate-950/60">
                  <table className="w-full border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5 text-slate-400">
                        <th className="px-2.5 py-2 font-bold">Node</th>
                        <th className="px-2 py-2 font-bold">Cost</th>
                        <th className="px-2 py-2 font-bold">Parent</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!snapshot || snapshot.costTable.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-2.5 py-3 text-slate-400">
                            Run UCS to inspect costs.
                          </td>
                        </tr>
                      ) : (
                        snapshot.costTable.map((row) => (
                          <tr key={row.node} className="border-b border-white/5">
                            <td className="px-2.5 py-1.5 font-bold text-white">
                              {row.node}
                            </td>
                            <td className="px-2 py-1.5 font-mono text-amber-300">
                              {row.cost}
                            </td>
                            <td className="px-2 py-1.5 text-slate-300">{row.parent}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {inspectorTab === 'compare' && <AlgorithmComparison />}
            </div>

            {/* Result Summary */}
            <div className="mt-3">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-75">
                Result
              </div>
              <div
                data-testid="inspector-result-box"
                className={`rounded-xl border p-2.5 text-[11px] leading-relaxed ${
                  isFinished && executionResult?.error
                    ? 'border-rose-400/40 bg-rose-950/60 text-rose-100'
                    : isFinished && executionResult?.path
                      ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-100'
                      : 'border-white/10 bg-slate-950/60 text-slate-300'
                }`}
              >
                {!executionResult ? (
                  'Press Run UCS to compute optimal path.'
                ) : !isFinished ? (
                  'Search in progress…'
                ) : executionResult.error ? (
                  executionResult.error
                ) : (
                  <div className="space-y-0.5">
                    <div>
                      <strong>Path:</strong> {executionResult.path?.join(' → ')}
                    </div>
                    <div>
                      <strong>Min Cost:</strong> {executionResult.cost} ·{' '}
                      <strong>Expanded:</strong> {executionResult.expandedCount}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        ) : (
          <motion.button
            key="inspector-pill"
            data-testid="expand-inspector-btn"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            onClick={() => setInspectorOpen(true)}
            style={{
              backgroundColor: world.surfaceColor,
              borderColor: `${world.borderColor}aa`,
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:brightness-110"
          >
            <Cpu className="h-4 w-4" style={{ color: world.accent }} />
            <span>Inspector</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

