import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Sparkles, Tag, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const SettingsModal: React.FC = () => {
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const particlesEnabled = useGameStore((s) => s.particlesEnabled);
  const showEdgeLabels = useGameStore((s) => s.showEdgeLabels);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const updateSetting = useGameStore((s) => s.updateSetting);

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900/95 p-6 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="settings-modal-title" className="text-base font-bold text-white">
                    Lab Settings & UCS Reference
                  </h2>
                  <p className="text-xs text-slate-400">
                    Audio, visual effects & algorithm mechanics
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close settings"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateSetting('soundEnabled', !soundEnabled)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                  soundEnabled
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-cyan-300" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  )}
                  Retro Sound FX
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {soundEnabled ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => updateSetting('particlesEnabled', !particlesEnabled)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                  particlesEnabled
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  Particle Effects
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {particlesEnabled ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => updateSetting('showEdgeLabels', !showEdgeLabels)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                  showEdgeLabels
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <Tag className="h-4 w-4 text-emerald-300" />
                  Edge Cost Badges
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {showEdgeLabels ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => updateSetting('reducedMotion', !reducedMotion)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                  reducedMotion
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <Zap className="h-4 w-4 text-violet-300" />
                  Reduced Motion
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {reducedMotion ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-300">
              <h3 className="mb-1.5 font-bold uppercase tracking-wider text-cyan-300">
                How Uniform-Cost Search Works
              </h3>
              <p>
                UCS expands the frontier node with the <strong>lowest cumulative path cost</strong>{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-cyan-200">g(n)</code>{' '}
                from a min-priority queue. Unlike BFS (which minimizes edge count), UCS guarantees
                the minimum-cost route on any graph with non-negative edge weights.
              </p>
              <p className="mt-2 text-slate-400">
                When a cheaper route to a queued node is discovered, UCS updates its best cost and
                parent, inserts the improved entry, and skips stale higher-cost entries when popped.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between text-[11px] text-slate-400">
              <span>Shortcuts: Space = Play/Pause · ←/→ = Step · F = Focus Mode</span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg bg-white/10 px-4 py-1.5 font-semibold text-white transition hover:bg-white/20"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

