import React, { useEffect, useRef } from 'react';
import { spriteController } from '../../engine/characterEngine';
import type { AnimationClip, HeroId } from '../../types';

interface SpritePreviewProps {
  heroId: HeroId;
  clip?: AnimationClip;
  size?: number;
  facing?: 1 | -1;
  className?: string;
}

export const SpritePreview: React.FC<SpritePreviewProps> = ({
  heroId,
  clip = 'idle',
  size = 76,
  facing = 1,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    spriteController.preloadHero(heroId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    let animState = {
      heroId,
      clip,
      frame: 0,
      elapsed: 0,
      facing,
    };

    let lastTime = performance.now();
    let rafId = 0;

    const renderLoop = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;
      animState = spriteController.advance(animState, dt);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);
        spriteController.draw(
          ctx,
          heroId,
          clip,
          animState.frame,
          size / 2,
          size * 0.7,
          size * 0.88,
          facing
        );
        ctx.restore();
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [heroId, clip, size, facing]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={className}
      aria-label={`${heroId} ${clip} animation preview`}
    />
  );
};

