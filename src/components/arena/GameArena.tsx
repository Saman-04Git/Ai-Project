import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  Maximize2,
  RotateCcw,
  Settings,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { getHeroById } from '../../characters';
import { soundFx } from '../../utils/soundFx';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';
import { SettingsModal } from '../common/SettingsModal';
import { SpritePreview } from '../common/SpritePreview';
import { PathRenderer } from '../graph/PathRenderer';
import { AdventureJournal } from '../hud/AdventureJournal';
import { MissionJournal } from '../hud/MissionJournal';
import { PlaybackDock } from '../hud/PlaybackDock';
import { SearchInspector } from '../hud/SearchInspector';
import { CharacterRenderer } from './CharacterRenderer';
import { PresentationMode } from './PresentationMode';
import { VictoryOverlay } from './VictoryOverlay';
import { WorldRenderer } from './WorldRenderer';

export const GameArena: React.FC = () => {
  const heroId = useGameStore((s) => s.heroId);
  const worldId = useGameStore((s) => s.worldId);
  const setScreen = useGameStore((s) => s.setScreen);
  const presentationMode = useGameStore((s) => s.presentationMode);
  const togglePresentationMode = useGameStore((s) => s.togglePresentationMode);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const missionOpen = useGameStore((s) => s.missionOpen);
  const inspectorOpen = useGameStore((s) => s.inspectorOpen);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const speedMs = useGameStore((s) => s.speedMs);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const executionResult = useGameStore((s) => s.executionResult);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const scenarioIndex = useGameStore((s) => s.scenarioIndex);
  const loadScenario = useGameStore((s) => s.loadScenario);
  const nextStep = useGameStore((s) => s.nextStep);
  const prevStep = useGameStore((s) => s.prevStep);
  const play = useGameStore((s) => s.play);
  const pause = useGameStore((s) => s.pause);

  const world = getWorldById(worldId);
  const hero = getHeroById(heroId);

  // Playback interval driver
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      nextStep();
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs, nextStep]);

  // Sound FX triggers on snapshot updates
  useEffect(() => {
    if (!soundEnabled || snapshotIndex < 0) return;
    const snap = snapshots[snapshotIndex];
    if (!snap) return;
    const isFinal = snapshotIndex >= snapshots.length - 1;
    if (isFinal && executionResult?.error) {
      soundFx.failure(true);
    } else if (isFinal && executionResult?.path) {
      soundFx.victory(true);
    } else if (snap.newLogs.some((l) => l.includes('Skip stale'))) {
      soundFx.stale(true);
    } else if (snap.newLogs.some((l) => l.includes('Discover') || l.includes('Update'))) {
      soundFx.discover(true);
    } else {
      soundFx.step(true);
    }
  }, [snapshotIndex, snapshots, executionResult, soundEnabled]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (useGameStore.getState().isPlaying) pause();
        else play();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        pause();
        nextStep();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        pause();
        prevStep();
      } else if (e.key.toLowerCase() === 'f') {
        togglePresentationMode();
      } else if (e.key === 'Escape' && presentationMode) {
        togglePresentationMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [play, pause, nextStep, prevStep, togglePresentationMode, presentationMode]);

  const statusLabel = !executionResult
    ? 'Ready'
    : snapshotIndex < snapshots.length - 1
      ? isPlaying
        ? 'Exploring'
        : 'Paused'
      : executionResult.error
        ? 'Halted'
        : 'Optimal Found';

  // Compute safe stage margins so floating panels never overlap graph nodes
  const leftPad = presentationMode ? 20 : missionOpen ? 268 : 24;
  const rightPad = presentationMode ? 20 : inspectorOpen ? 284 : 24;

  return (
    <motion.div
      data-testid="game-arena"
      data-world={worldId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      style={{ backgroundColor: world.bgColor }}
      className="relative h-screen w-screen overflow-hidden select-none"
    >
      {/* Full-bleed animated world environment */}
      <WorldRenderer />

      {/* Compact Top Floating HUD Bar */}
      {!presentationMode && (
        <header
          data-testid="arena-hud-bar"
          style={{
            backgroundColor: world.surfaceColor,
            borderColor: `${world.borderColor}88`,
            color: world.textColor,
          }}
          className="pointer-events-auto fixed top-3 left-4 right-4 z-30 flex h-11 items-center justify-between rounded-2xl border px-3.5 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen('landing')}
              className="flex items-center gap-2 text-left transition hover:opacity-85"
              title="Back to Title"
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-950"
                style={{ backgroundColor: world.accent }}
              >
                <Compass className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span className="text-sm font-black tracking-tight">RouteOpt</span>
            </button>

            <span className="hidden h-4 w-px bg-white/15 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <span
                data-testid="hud-world-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/50 px-2.5 py-0.5 text-[11px] font-bold"
              >
                <Sparkles className="h-3 w-3" style={{ color: world.accent }} />
                {world.name}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                  statusLabel === 'Optimal Found'
                    ? 'bg-emerald-500/25 text-emerald-300'
                    : statusLabel === 'Halted'
                      ? 'bg-rose-500/25 text-rose-300'
                      : 'bg-white/10 text-slate-200'
                }`}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="switch-hero-btn"
              onClick={() => {
                pause();
                setScreen('characters');
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/45 px-2.5 text-xs font-bold text-white transition hover:bg-white/15"
            >
              <SpritePreview heroId={heroId} clip="idle" size={22} />
              <span className="hidden md:inline">{hero.name}</span>
              <UserCheck className="h-3.5 w-3.5 md:hidden" />
            </button>

            <button
              type="button"
              data-testid="switch-world-btn"
              onClick={() => {
                pause();
                setScreen('worlds');
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/45 px-2.5 text-xs font-bold text-white transition hover:bg-white/15"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: world.accent }} />
              <span className="hidden sm:inline">World</span>
            </button>

            <button
              type="button"
              data-testid="presentation-mode-btn"
              onClick={() => togglePresentationMode(true)}
              title="Focus / Presentation Mode (F)"
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/45 px-2.5 text-xs font-bold text-white transition hover:bg-white/15"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Focus</span>
            </button>

            <button
              type="button"
              data-testid="settings-btn"
              onClick={() => setSettingsOpen(true)}
              title="Settings & UCS Guide"
              aria-label="Settings"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-slate-950/45 text-white transition hover:bg-white/15"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              data-testid="reset-arena-btn"
              onClick={() => loadScenario(scenarioIndex ?? 0)}
              title="Reset Current Scenario"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-slate-950/45 px-2.5 text-xs font-bold text-white transition hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </header>
      )}

      {/* Synchronized SVG Graph + Animated Character Stage */}
      <div
        style={{
          left: leftPad,
          right: rightPad,
          top: presentationMode ? 24 : 68,
          bottom: presentationMode ? 24 : 98,
        }}
        className="pointer-events-none fixed z-10 flex items-center justify-center transition-all duration-300"
      >
        <div className="pointer-events-auto relative aspect-[800/460] max-h-full max-w-full w-full">
          <PathRenderer />
          <CharacterRenderer />
        </div>
      </div>

      {/* Floating Drawers & Docks */}
      {!presentationMode && (
        <>
          <MissionJournal />
          <SearchInspector />
          <PlaybackDock />
          <AdventureJournal />
        </>
      )}

      <PresentationMode />
      <VictoryOverlay />
      <SettingsModal />
    </motion.div>
  );
};

