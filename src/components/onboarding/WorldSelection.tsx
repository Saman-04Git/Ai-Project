import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, MapPin } from 'lucide-react';
import { drawWorldBackdrop } from '../../engine/worldEngine';
import { useGameStore } from '../../store/useGameStore';
import type { WorldId } from '../../types';
import { WORLDS } from '../../worlds';
import { MagneticButton } from '../common/MagneticButton';

const WorldMiniCanvas: React.FC<{ worldId: WorldId; active: boolean }> = ({
  worldId,
  active,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 320;
    canvas.height = 184;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.save();
      ctx.scale(320 / 800, 184 / 460);
      drawWorldBackdrop(ctx, worldId, t, 800, 460);
      ctx.restore();
      if (active) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [worldId, active]);

  return (
    <canvas
      ref={canvasRef}
      className="h-32 w-full rounded-xl object-cover"
      aria-label={`${worldId} biome preview`}
    />
  );
};

export const WorldSelection: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const setWorldId = useGameStore((s) => s.setWorldId);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <motion.section
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen w-full bg-slate-950 px-6 py-7 sm:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-cyan-300">
              03 / SELECT ENVIRONMENT
            </span>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Where to next?
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Each world generates its own terrain, animated atmosphere, checkpoint landmarks,
              and curved or stepped route geometry.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-widest text-slate-300">
            03 / WORLD
          </span>
        </div>

        {/* 7 Worlds Grid */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {WORLDS.map((w, idx) => {
            const selected = w.id === worldId;
            return (
              <motion.button
                key={w.id}
                type="button"
                data-testid={`world-card-${w.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.35 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setWorldId(w.id)}
                className="relative flex flex-col rounded-2xl border border-white/10 bg-slate-900/75 p-3.5 text-left transition hover:border-white/25"
                style={{
                  boxShadow: selected ? `0 0 30px ${w.accent}33` : undefined,
                }}
              >
                {selected && (
                  <motion.div
                    layoutId="world-selected-ring"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="pointer-events-none absolute inset-0 rounded-2xl border-2"
                    style={{ borderColor: w.accent }}
                  />
                )}

                {selected && (
                  <span
                    className="absolute top-5 right-5 z-10 flex h-6 w-6 items-center justify-center rounded-full text-slate-950 shadow"
                    style={{ backgroundColor: w.accent }}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}

                <WorldMiniCanvas worldId={w.id} active={selected} />

                <div className="mt-3 flex items-center justify-between gap-2">
                  <strong className="text-base font-extrabold text-white">{w.name}</strong>
                  <span
                    className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: `${w.accent}22`, color: w.accent }}
                  >
                    {w.pathStyle.replace('-', ' ')}
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-semibold text-slate-300">
                  {w.subtitle}
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                  {w.description}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <MapPin className="h-3 w-3" style={{ color: w.accent }} />
                  <span>
                    {w.checkpointLabel} → {w.destinationLabel}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('characters')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <MagneticButton
            dataTestId="enter-world-btn"
            onClick={() => setScreen('arena')}
            className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/20"
          >
            <span>Enter World</span>
            <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>
    </motion.section>
  );
};

