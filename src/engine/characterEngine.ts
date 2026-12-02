import {
  ANIMATION_CLIPS,
  FRAMES_PER_CLIP,
  SPRITE_CELL_SIZE,
  getHeroById,
} from '../characters';
import { drawCharacterFrame } from '../characters/characterPainter';
import type { AnimationClip, HeroId } from '../types';

export interface CharacterAnimationState {
  heroId: HeroId;
  clip: AnimationClip;
  frame: number;
  elapsed: number;
  facing: 1 | -1;
}

const CLIP_FPS: Record<AnimationClip, number> = {
  idle: 7,
  walk: 10,
  run: 14,
  jump: 11,
  turn: 14,
  ride: 12,
  celebrate: 11,
  failure: 8,
};

/**
 * Loads local PNG sprite sheets (8 clips x 6 frames = 48 frames at 128x128 each)
 * and renders articulated frames with zero-latency offscreen fallback.
 */
export class SpriteAnimationController {
  private sheets = new Map<HeroId, HTMLImageElement>();
  private fallbackSheets = new Map<HeroId, HTMLCanvasElement>();
  private loading = new Set<HeroId>();

  preloadHero(heroId: HeroId): void {
    if (this.sheets.has(heroId) || this.loading.has(heroId)) return;
    if (typeof Image === 'undefined') return;

    this.loading.add(heroId);
    const hero = getHeroById(heroId);
    const img = new Image();
    img.onload = () => {
      this.sheets.set(heroId, img);
      this.loading.delete(heroId);
    };
    img.onerror = () => {
      this.loading.delete(heroId);
    };
    img.src = hero.spriteSheetUrl;
  }

  private getFallbackSheet(heroId: HeroId): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const existing = this.fallbackSheets.get(heroId);
    if (existing) return existing;

    const canvas = document.createElement('canvas');
    canvas.width = FRAMES_PER_CLIP * SPRITE_CELL_SIZE;
    canvas.height = ANIMATION_CLIPS.length * SPRITE_CELL_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ANIMATION_CLIPS.forEach((clip, row) => {
      for (let col = 0; col < FRAMES_PER_CLIP; col++) {
        ctx.save();
        ctx.translate(col * SPRITE_CELL_SIZE, row * SPRITE_CELL_SIZE);
        drawCharacterFrame(ctx, heroId, clip, col, FRAMES_PER_CLIP, 64, 74);
        ctx.restore();
      }
    });

    this.fallbackSheets.set(heroId, canvas);
    return canvas;
  }

  advance(state: CharacterAnimationState, deltaMs: number): CharacterAnimationState {
    const fps = CLIP_FPS[state.clip];
    const frameDuration = 1000 / fps;
    let elapsed = state.elapsed + deltaMs;
    let frame = state.frame;

    if (elapsed >= frameDuration) {
      const steps = Math.floor(elapsed / frameDuration);
      elapsed = elapsed % frameDuration;
      frame = (frame + steps) % FRAMES_PER_CLIP;
    }

    return { ...state, frame, elapsed };
  }

  draw(
    ctx: CanvasRenderingContext2D,
    heroId: HeroId,
    clip: AnimationClip,
    frame: number,
    x: number,
    y: number,
    size = 76,
    facing: 1 | -1 = 1
  ): void {
    this.preloadHero(heroId);
    const row = ANIMATION_CLIPS.indexOf(clip);
    const col = ((frame % FRAMES_PER_CLIP) + FRAMES_PER_CLIP) % FRAMES_PER_CLIP;
    const source: CanvasImageSource | null =
      this.sheets.get(heroId) ?? this.getFallbackSheet(heroId);

    ctx.save();
    ctx.translate(x, y);
    if (facing < 0) {
      ctx.scale(-1, 1);
    }

    if (source) {
      ctx.drawImage(
        source,
        col * SPRITE_CELL_SIZE,
        Math.max(0, row) * SPRITE_CELL_SIZE,
        SPRITE_CELL_SIZE,
        SPRITE_CELL_SIZE,
        -size / 2,
        -size * 0.72,
        size,
        size
      );
    } else {
      const scale = size / SPRITE_CELL_SIZE;
      ctx.scale(scale, scale);
      drawCharacterFrame(ctx, heroId, clip, col, FRAMES_PER_CLIP, 0, -18);
    }

    ctx.restore();
  }
}

export const spriteController = new SpriteAnimationController();

