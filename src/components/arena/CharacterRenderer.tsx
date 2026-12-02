import React, { useEffect, useRef } from 'react';
import { getHeroById } from '../../characters';
import { ParticleSystem, selectTravelClip } from '../../engine/animationEngine';
import { spriteController } from '../../engine/characterEngine';
import { buildRouteSampler } from '../../engine/pathEngine';
import { WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from '../../engine/worldEngine';
import { useGameStore } from '../../store/useGameStore';
import type { AnimationClip } from '../../types';
import { getWorldById } from '../../worlds';

export const CharacterRenderer: React.FC = () => {
  const heroId = useGameStore((s) => s.heroId);
  const worldId = useGameStore((s) => s.worldId);
  const positions = useGameStore((s) => s.positions);
  const source = useGameStore((s) => s.source);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const executionResult = useGameStore((s) => s.executionResult);
  const journeyStatus = useGameStore((s) => s.journeyStatus);
  const completeJourney = useGameStore((s) => s.completeJourney);
  const speedMs = useGameStore((s) => s.speedMs);
  const particlesEnabled = useGameStore((s) => s.particlesEnabled);
  const reducedMotion = useGameStore((s) => s.reducedMotion);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef(new ParticleSystem());
  const routeKeyRef = useRef<string>('');
  const travelProgressRef = useRef<number>(0);
  const celebrationTriggeredRef = useRef<boolean>(false);
  const completionTriggeredRef = useRef<boolean>(false);

  const optimalPath = journeyStatus === 'idle' ? null : executionResult?.path ?? null;
  const snapshot = snapshotIndex >= 0 ? snapshots[snapshotIndex] ?? null : null;
  const isFinishedError =
    executionResult !== null &&
    executionResult.error !== null &&
    snapshotIndex >= snapshots.length - 1;

  // Reset route travel progress whenever a new optimal path arrives or resets
  useEffect(() => {
    const newKey = optimalPath ? optimalPath.join('->') : '';
    if (newKey !== routeKeyRef.current) {
      routeKeyRef.current = newKey;
      travelProgressRef.current = 0;
      celebrationTriggeredRef.current = false;
      completionTriggeredRef.current = false;
      if (!newKey) {
        particlesRef.current.clear();
      }
    }
  }, [optimalPath]);

  useEffect(() => {
    spriteController.preloadHero(heroId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const world = getWorldById(worldId);
    const hero = getHeroById(heroId);
    const sampler =
      optimalPath && optimalPath.length >= 2
        ? buildRouteSampler(optimalPath, positions, world.pathStyle)
        : null;

    let animState = {
      heroId,
      clip: 'idle' as AnimationClip,
      frame: 0,
      elapsed: 0,
      facing: 1 as 1 | -1,
    };

    let lastTime = performance.now();
    let trailAcc = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dtMs = Math.min(80, now - lastTime);
      const dtSec = dtMs / 1000;
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;
      const scaleX = cssW / WORLD_LOGICAL_WIDTH;
      const scaleY = cssH / WORLD_LOGICAL_HEIGHT;

      const sourcePos = positions.get(source) ?? { x: 160, y: 235 };
      let drawX = sourcePos.x;
      let drawY = sourcePos.y - 12;
      let facing: 1 | -1 = 1;
      let targetClip: AnimationClip = 'idle';

      if (isFinishedError) {
        targetClip = 'failure';
      } else if (sampler && optimalPath && optimalPath.length >= 2) {
        if (journeyStatus === 'skipped' || journeyStatus === 'completed') {
          travelProgressRef.current = 1;
        } else if (reducedMotion) {
          travelProgressRef.current = 1;
        } else if (travelProgressRef.current < 1) {
          const durationSec = Math.max(1.1, (optimalPath.length - 1) * 0.78 / hero.speedMultiplier);
          travelProgressRef.current = Math.min(1, travelProgressRef.current + dtSec / durationSec);
        }

        const sample = sampler.sampleAtProgress(travelProgressRef.current);
        drawX = sample.point.x;
        drawY = sample.point.y - 10;
        facing = sample.facing;

        if (travelProgressRef.current >= 1) {
          targetClip = 'celebrate';
          if (!celebrationTriggeredRef.current) {
            celebrationTriggeredRef.current = true;
            if (particlesEnabled) {
              particlesRef.current.emitBurst(
                drawX,
                drawY - 12,
                26,
                [world.accent, world.secondaryAccent, '#fde047', '#ffffff'],
                worldId === 'minecraft' ? 'pixel' : 'star',
                145
              );
            }
          }
        } else {
          targetClip = selectTravelClip(
            heroId,
            worldId,
            sample.isJumping,
            sample.isTurning,
            speedMs
          );
          if (particlesEnabled) {
            trailAcc += dtSec;
            if (trailAcc >= 0.045) {
              trailAcc = 0;
              particlesRef.current.emitTrail(
                drawX,
                drawY + 12,
                world.accent,
                worldId === 'minecraft' ? 'pixel' : worldId === 'sonic' ? 'ring' : 'circle'
              );
            }
          }
        }
      } else if (snapshot?.current && positions.has(snapshot.current)) {
        const currPos = positions.get(snapshot.current)!;
        facing = currPos.x < sourcePos.x ? -1 : 1;
      }

      if (targetClip !== animState.clip) {
        animState = { ...animState, clip: targetClip, frame: 0, elapsed: 0, facing };
      } else {
        animState = { ...animState, facing };
      }

      const previousClip = animState.clip;
      const previousFrame = animState.frame;
      animState = spriteController.advance(animState, dtMs);
      const celebrationFinished =
        journeyStatus === 'animating' &&
        previousClip === 'celebrate' &&
        animState.clip === 'celebrate' &&
        animState.frame < previousFrame;
      particlesRef.current.update(dtSec);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.scale(scaleX, scaleY);

      if (particlesEnabled) {
        particlesRef.current.draw(ctx);
      }

      spriteController.draw(
        ctx,
        heroId,
        animState.clip,
        animState.frame,
        drawX,
        drawY,
        74,
        animState.facing
      );
      ctx.restore();

      if (
        journeyStatus === 'animating' &&
        optimalPath &&
        optimalPath.length < 2 &&
        !completionTriggeredRef.current
      ) {
        completionTriggeredRef.current = true;
        completeJourney();
      } else if (celebrationFinished && !completionTriggeredRef.current) {
        completionTriggeredRef.current = true;
        completeJourney();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [
    heroId,
    worldId,
    positions,
    source,
    snapshots,
    snapshotIndex,
    optimalPath,
    snapshot,
    journeyStatus,
    isFinishedError,
    speedMs,
    particlesEnabled,
    reducedMotion,
    completeJourney,
  ]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="character-canvas"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

