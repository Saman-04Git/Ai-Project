import React from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight, Compass, Cpu, Play, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { MagneticButton } from '../common/MagneticButton';
import { SpritePreview } from '../common/SpritePreview';

export const LandingPage: React.FC = () => {
  const setScreen = useGameStore((s) => s.setScreen);
  const heroId = useGameStore((s) => s.heroId);

  const mouseX = useMotionValue(60);
  const mouseY = useMotionValue(35);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(620px circle at ${smoothX}% ${smoothY}%, rgba(56, 189, 248, 0.16), rgba(139, 92, 246, 0.08) 40%, transparent 72%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <motion.section
      onPointerMove={handlePointerMove}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.24 }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-slate-950 px-6 py-6 sm:px-12 lg:px-20"
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Top Navigation Bar */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-lg shadow-cyan-500/10">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="text-sm font-black tracking-widest text-white">ROUTEOPT</span>
            <span className="ml-2 hidden text-xs text-slate-400 sm:inline">
              / UNIFORM-COST SEARCH ADVENTURE
            </span>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-widest text-slate-300">
          01 / INTRO
        </span>
      </motion.header>

      {/* Main Hero Stage */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-center gap-12 py-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1.5 text-[11px] font-extrabold tracking-widest text-violet-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            INTERACTIVE ALGORITHM LAB
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Every path <br />
            has a{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              price.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.45 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Choose an animated hero, enter one of seven living game worlds, and watch
            Uniform-Cost Search discover the true minimum-cost route in real time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.45 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              dataTestId="start-adventure-btn"
              onClick={() => setScreen('characters')}
              className="group inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-violet-600 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-indigo-500/25"
            >
              <span>Choose Hero & World</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </MagneticButton>

            <button
              type="button"
              data-testid="quick-arena-btn"
              onClick={() => setScreen('arena')}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-sm font-bold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/10"
            >
              <Play className="h-4 w-4 text-cyan-300" />
              Jump to Arena
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.42, duration: 0.5 }}
            className="mt-9 grid grid-cols-3 gap-3 max-w-lg"
          >
            {[
              { label: 'Playable Worlds', value: '7 Biomes' },
              { label: 'Sprite Poses', value: '336 Frames' },
              { label: 'Core Engine', value: 'UCS vs BFS' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-slate-900/60 p-3 backdrop-blur-sm"
              >
                <div className="text-sm font-black text-cyan-300">{stat.value}</div>
                <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Interactive Animated Route Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.55, type: 'spring', stiffness: 200, damping: 24 }}
          className="lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-slate-900/95 via-indigo-950/70 to-slate-900/95 p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-2 text-cyan-300">
                <Cpu className="h-4 w-4" />
                LIVE COST OPTIMIZATION PREVIEW
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-300">
                UCS: 5 vs BFS: 10
              </span>
            </div>

            <div className="relative rounded-2xl border border-white/10 bg-slate-950/80 p-3">
              <svg viewBox="0 0 500 320" className="w-full">
                <defs>
                  <linearGradient id="landingOptimalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#4ade80" />
                  </linearGradient>
                </defs>

                {/* Non-optimal routes */}
                <path
                  d="M 72 165 Q 250 185 428 165"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="4"
                  strokeDasharray="7 6"
                />
                <path
                  d="M 72 165 Q 150 265 250 265 Q 350 265 428 165"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="4"
                />

                {/* Optimal Curved Route */}
                <motion.path
                  d="M 72 165 Q 160 65 250 65 Q 340 65 428 165"
                  fill="none"
                  stroke="url(#landingOptimalGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.1, ease: 'easeInOut' }}
                />

                {/* Cost Labels */}
                <g fontSize="13" fontWeight="800" textAnchor="middle">
                  <rect x="140" y="74" width="26" height="22" rx="7" fill="#0f172a" stroke="#22d3ee" />
                  <text x="153" y="89" fill="#67e8f9">2</text>

                  <rect x="334" y="74" width="26" height="22" rx="7" fill="#0f172a" stroke="#4ade80" />
                  <text x="347" y="89" fill="#86efac">3</text>

                  <rect x="235" y="162" width="32" height="22" rx="7" fill="#0f172a" stroke="#475569" />
                  <text x="251" y="177" fill="#94a3b8">10</text>

                  <rect x="140" y="232" width="26" height="22" rx="7" fill="#0f172a" stroke="#475569" />
                  <text x="153" y="247" fill="#94a3b8">4</text>

                  <rect x="334" y="232" width="26" height="22" rx="7" fill="#0f172a" stroke="#475569" />
                  <text x="347" y="247" fill="#94a3b8">5</text>
                </g>

                {/* Graph Nodes */}
                {[
                  { id: 'A', x: 72, y: 165, stroke: '#22d3ee', fill: '#083344' },
                  { id: 'B', x: 250, y: 65, stroke: '#4ade80', fill: '#064e3b' },
                  { id: 'C', x: 250, y: 265, stroke: '#64748b', fill: '#1e293b' },
                  { id: 'D', x: 428, y: 165, stroke: '#4ade80', fill: '#064e3b' },
                ].map((n) => (
                  <g key={n.id}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="24"
                      fill={n.fill}
                      stroke={n.stroke}
                      strokeWidth="3.5"
                    />
                    <text
                      x={n.x}
                      y={n.y + 5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="16"
                      fontWeight="800"
                    >
                      {n.id}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Animated sprite running preview in corner */}
              <div className="pointer-events-none absolute right-4 bottom-3 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-1.5 backdrop-blur">
                <SpritePreview heroId={heroId} clip="run" size={48} />
                <div className="text-[11px]">
                  <div className="font-bold text-white">Optimal: A → B → D</div>
                  <div className="text-emerald-300">Minimum Cost = 5</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <footer className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between text-xs text-slate-500">
        <span>100% Client-Side UCS & BFS Engine · Local Sprite & World Assets</span>
        <span>Zero External Dependencies</span>
      </footer>
    </motion.section>
  );
};

