import type { AnimationClip, HeroId, WorldId } from '../types';
import { getHeroById } from '../characters';
import { getWorldById } from '../worlds';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'circle' | 'spark' | 'ring' | 'star' | 'pixel';
}

export class ParticleSystem {
  particles: Particle[] = [];

  emitBurst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    shape: Particle['shape'] = 'spark',
    speed = 110
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const mag = speed * (0.4 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 25,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.65,
        size: 3 + Math.random() * 4.5,
        color: colors[i % colors.length],
        shape,
      });
    }
  }

  emitTrail(x: number, y: number, color: string, shape: Particle['shape'] = 'circle'): void {
    if (this.particles.length > 180) return;
    this.particles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 18,
      vy: -12 - Math.random() * 18,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.25,
      size: 2.5 + Math.random() * 3,
      color,
      shape,
    });
  }

  update(dtSeconds: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dtSeconds;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dtSeconds;
      p.y += p.vy * dtSeconds;
      p.vy += 40 * dtSeconds;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'ring') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'pixel') {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else if (p.shape === 'star') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 5);
        ctx.beginPath();
        for (let s = 0; s < 5; s++) {
          const a = (s * Math.PI * 2) / 5;
          const b = a + Math.PI / 5;
          ctx.lineTo(Math.cos(a) * p.size, Math.sin(a) * p.size);
          ctx.lineTo(Math.cos(b) * p.size * 0.45, Math.sin(b) * p.size * 0.45);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  clear(): void {
    this.particles = [];
  }
}

export function selectTravelClip(
  heroId: HeroId,
  worldId: WorldId,
  isJumping: boolean,
  isTurning: boolean,
  speedMs: number
): AnimationClip {
  if (isTurning) return 'turn';
  if (isJumping) return 'jump';
  if (heroId === 'rider' || worldId === 'road') return 'ride';

  const hero = getHeroById(heroId);
  const world = getWorldById(worldId);

  if (hero.preferredClip === 'ride') return 'ride';
  if (speedMs <= 650 || hero.id === 'sonic' || world.defaultTravelClip === 'run') {
    return 'run';
  }
  return world.defaultTravelClip;
}

