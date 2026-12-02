import React, { useEffect, useRef } from 'react';
import {
  WORLD_LOGICAL_HEIGHT,
  WORLD_LOGICAL_WIDTH,
  drawWorldBackdrop,
} from '../../engine/worldEngine';
import { useGameStore } from '../../store/useGameStore';

export const WorldRenderer: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;
      const scale = Math.max(
        cssW / WORLD_LOGICAL_WIDTH,
        cssH / WORLD_LOGICAL_HEIGHT
      );
      const ox = (cssW - WORLD_LOGICAL_WIDTH * scale) / 2;
      const oy = (cssH - WORLD_LOGICAL_HEIGHT * scale) / 2;

      const t = reducedMotion ? 0 : (now - start) / 1000;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      drawWorldBackdrop(ctx, worldId, t, WORLD_LOGICAL_WIDTH, WORLD_LOGICAL_HEIGHT);
      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [worldId, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="world-canvas"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

