import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { ANIMATION_CLIPS, HEROES, getHeroById } from '../../characters';
import { useGameStore } from '../../store/useGameStore';
import type { AnimationClip } from '../../types';
import { MagneticButton } from '../common/MagneticButton';
import { SpritePreview } from '../common/SpritePreview';

export const CharacterSelection: React.FC = () => {
  const heroId = useGameStore((s) => s.heroId);
  const setHeroId = useGameStore((s) => s.setHeroId);
  const setScreen = useGameStore((s) => s.setScreen);
  const [previewClip, setPreviewClip] = useState<AnimationClip>('run');

  const selectedHero = getHeroById(heroId);

  return (
    <motion.section
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen w-full bg-slate-950 px-6 py-7 sm:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-cyan-300">
              02 / SELECT YOUR HERO
            </span>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Choose your adventurer.
            </h1>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-widest text-slate-300">
            02 / HERO
          </span>
        </div>

        {/* Main layout: Hero Roster Grid + Live Sprite Animation Stage */}
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* 7 Heroes Grid */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-4">
            {HEROES.map((hero, idx) => {
              const selected = hero.id === heroId;
              return (
                <motion.button
                  key={hero.id}
                  type="button"
                  data-testid={`hero-card-${hero.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.35 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setHeroId(hero.id)}
                  className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-transparent bg-slate-900/95 shadow-xl'
                      : 'border-white/10 bg-slate-900/60 hover:border-white/25'
                  }`}
                  style={{
                    boxShadow: selected ? `0 0 28px ${hero.accent}33` : undefined,
                  }}
                >
                  {selected && (
                    <motion.div
                      layoutId="hero-selected-ring"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="pointer-events-none absolute inset-0 rounded-2xl border-2"
                      style={{ borderColor: hero.accent }}
                    />
                  )}

                  {selected && (
                    <span
                      className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full text-slate-950"
                      style={{ backgroundColor: hero.accent }}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}

                  <div className="mx-auto my-1 flex h-24 w-24 items-center justify-center">
                    <SpritePreview
                      heroId={hero.id}
                      clip={selected ? previewClip : 'idle'}
                      size={104}
                    />
                  </div>

                  <div className="mt-2 w-full">
                    <div className="text-base font-extrabold text-white">{hero.name}</div>
                    <div className="text-xs font-semibold" style={{ color: hero.accent }}>
                      {hero.title}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Live Sprite Inspector Stage */}
          <motion.div
            key={selectedHero.id}
            initial={{ opacity: 0.7, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col justify-between rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900 to-slate-950 p-6 lg:col-span-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: `${selectedHero.accent}22`,
                    color: selectedHero.accent,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  LIVE SPRITE STAGE
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  48 Frames · 8 Clips
                </span>
              </div>

              <div className="my-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/90 py-5">
                <SpritePreview heroId={selectedHero.id} clip={previewClip} size={136} />
                <div className="mt-2 text-xl font-black text-white">{selectedHero.name}</div>
                <p className="mt-1 px-4 text-center text-xs leading-relaxed text-slate-400">
                  {selectedHero.tagline}
                </p>
              </div>

              {/* Clip Tester Buttons */}
              <div>
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Test Animation Clips
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {ANIMATION_CLIPS.map((clip) => {
                    const active = previewClip === clip;
                    return (
                      <button
                        key={clip}
                        type="button"
                        onClick={() => setPreviewClip(clip)}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold capitalize transition ${
                          active
                            ? 'bg-cyan-500 text-slate-950 shadow'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {clip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stats */}
              <div className="mt-5 space-y-2.5">
                {(
                  [
                    ['Agility', selectedHero.stats.agility],
                    ['Stamina', selectedHero.stats.stamina],
                    ['Focus', selectedHero.stats.focus],
                  ] as const
                ).map(([label, val]) => (
                  <div key={label}>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                      <span>{label}</span>
                      <span>{val}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        transition={{ duration: 0.4 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: selectedHero.accent }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation Actions */}
        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('landing')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <MagneticButton
            dataTestId="choose-world-btn"
            onClick={() => setScreen('worlds')}
            className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-cyan-500/20"
          >
            <span>Choose World</span>
            <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </div>
    </motion.section>
  );
};

