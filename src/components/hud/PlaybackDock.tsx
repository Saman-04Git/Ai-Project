import React from 'react';
import { motion } from 'motion/react';
import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  StepBack,
  StepForward,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';
import { MagneticButton } from '../common/MagneticButton';

export const PlaybackDock: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const speedMs = useGameStore((s) => s.speedMs);
  const runSearch = useGameStore((s) => s.runSearch);
  const play = useGameStore((s) => s.play);
  const pause = useGameStore((s) => s.pause);
  const nextStep = useGameStore((s) => s.nextStep);
  const prevStep = useGameStore((s) => s.prevStep);
  const seekStep = useGameStore((s) => s.seekStep);
  const restartSearch = useGameStore((s) => s.restartSearch);
  const skipToResult = useGameStore((s) => s.skipToResult);
  const setSpeedMs = useGameStore((s) => s.setSpeedMs);

  const world = getWorldById(worldId);
  const hasSnapshots = snapshots.length > 0;
  const maxIdx = Math.max(0, snapshots.length - 1);
  const displayStep = hasSnapshots ? snapshotIndex + 1 : 0;

  return (
    <motion.div
      data-testid="playback-dock"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      style={{
        backgroundColor: world.surfaceColor,
        borderColor: `${world.borderColor}aa`,
        color: world.textColor,
      }}
      className="pointer-events-auto fixed bottom-4 left-1/2 z-30 flex w-[min(94vw,600px)] -translate-x-1/2 flex-col gap-2 rounded-2xl border px-4 py-2.5 shadow-2xl backdrop-blur-md"
    >
      {/* Top Row: Primary Run + Transport + Speed */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MagneticButton
          dataTestId="run-ucs-btn"
          onClick={runSearch}
          style={{
            background: `linear-gradient(120deg, ${world.accent}, ${world.secondaryAccent})`,
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl px-3.5 text-xs font-black text-slate-950 shadow-md"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Run UCS</span>
        </MagneticButton>

        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="restart-btn"
            onClick={restartSearch}
            disabled={!hasSnapshots}
            title="Restart"
            aria-label="Restart"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/15"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            data-testid="prev-step-btn"
            onClick={prevStep}
            disabled={!hasSnapshots || snapshotIndex <= 0}
            title="Previous Step"
            aria-label="Previous Step"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/15"
          >
            <StepBack className="h-3.5 w-3.5" />
          </button>

          {isPlaying ? (
            <button
              type="button"
              data-testid="pause-btn"
              onClick={pause}
              title="Pause"
              aria-label="Pause"
              className="flex h-8 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/20 text-amber-200 transition hover:bg-amber-500/30"
            >
              <Pause className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="play-btn"
              onClick={play}
              title="Play"
              aria-label="Play"
              className="flex h-8 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            data-testid="next-step-btn"
            onClick={nextStep}
            title="Next Step"
            aria-label="Next Step"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/15"
          >
            <StepForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            data-testid="skip-result-btn"
            onClick={skipToResult}
            title="Skip to Result"
            aria-label="Skip to Result"
            className="flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-bold text-white transition hover:bg-white/15"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Result</span>
          </button>
        </div>

        {/* Speed Control */}
        <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider opacity-80">
          <RotateCcw className="h-3 w-3 hidden sm:block" />
          <span>Speed</span>
          <input
            type="range"
            min={150}
            max={1600}
            step={50}
            value={1750 - speedMs}
            onChange={(e) => setSpeedMs(1750 - Number(e.target.value))}
            aria-label="Playback speed"
            className="h-1.5 w-16 accent-cyan-400"
          />
        </label>
      </div>

      {/* Timeline Scrubber */}
      <div className="flex items-center gap-3 text-[11px]">
        <input
          type="range"
          data-testid="timeline-slider"
          min={0}
          max={maxIdx}
          value={Math.max(0, snapshotIndex)}
          disabled={!hasSnapshots}
          onChange={(e) => seekStep(Number(e.target.value))}
          aria-label="Execution timeline"
          className="h-1.5 flex-1 accent-emerald-400"
        />
        <span
          data-testid="step-counter"
          className="min-w-[54px] text-right font-mono text-[11px] font-bold opacity-85"
        >
          {displayStep} / {snapshots.length}
        </span>
      </div>
    </motion.div>
  );
};

