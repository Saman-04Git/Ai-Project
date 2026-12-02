import React from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { GameArena } from './components/arena/GameArena';
import { ToastBanner } from './components/common/ToastBanner';
import { CharacterSelection } from './components/onboarding/CharacterSelection';
import { LandingPage } from './components/onboarding/LandingPage';
import { WorldSelection } from './components/onboarding/WorldSelection';
import { useGameStore } from './store/useGameStore';

export const App: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const reducedMotion = useGameStore((s) => s.reducedMotion);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <main className="min-h-screen w-full bg-slate-950 text-slate-100">
        <AnimatePresence mode="wait">
          {screen === 'landing' && <LandingPage key="landing" />}
          {screen === 'characters' && <CharacterSelection key="characters" />}
          {screen === 'worlds' && <WorldSelection key="worlds" />}
          {screen === 'arena' && <GameArena key="arena" />}
        </AnimatePresence>
        <ToastBanner />
      </main>
    </MotionConfig>
  );
};

export default App;

