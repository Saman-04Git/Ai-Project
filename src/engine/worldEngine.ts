import type { WorldId } from '../types';

export const WORLD_LOGICAL_WIDTH = 800;
export const WORLD_LOGICAL_HEIGHT = 460;

/**
 * Renders the full procedural environment for each of the 7 worlds onto an 800x460 logical canvas.
 * Time parameter drives waterfalls, clouds, swaying grass, spinning coins/rings, rain, and torches.
 */
export function drawWorldBackdrop(
  ctx: CanvasRenderingContext2D,
  worldId: WorldId,
  timeSec: number,
  width = WORLD_LOGICAL_WIDTH,
  height = WORLD_LOGICAL_HEIGHT
): void {
  ctx.save();
  switch (worldId) {
    case 'pokemon':
      drawPokemonWorld(ctx, timeSec, width, height);
      break;
    case 'minecraft':
      drawMinecraftWorld(ctx, timeSec, width, height);
      break;
    case 'mario':
      drawMarioWorld(ctx, timeSec, width, height);
      break;
    case 'sonic':
      drawSonicWorld(ctx, timeSec, width, height);
      break;
    case 'road':
      drawRoadWorld(ctx, timeSec, width, height);
      break;
    case 'cave':
      drawCaveWorld(ctx, timeSec, width, height);
      break;
    case 'cyber':
      drawCyberWorld(ctx, timeSec, width, height);
      break;
  }
  ctx.restore();
}

function drawPokemonWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  // Warm meadow grass gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e4f38');
  bg.addColorStop(0.28, '#2b6a46');
  bg.addColorStop(1, '#1b4732');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Rolling meadow strips
  ctx.fillStyle = 'rgba(104, 189, 114, 0.14)';
  for (let y = 55; y < h; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 80) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + y) * 12);
    }
    ctx.lineTo(w, y + 26);
    ctx.lineTo(0, y + 26);
    ctx.closePath();
    ctx.fill();
  }

  // Shimmering Viridian Pond (bottom-left)
  ctx.save();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.ellipse(115, 388, 72, 34, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Animated water ripples
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.7 + i * 0.33) % 1;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath();
    ctx.ellipse(115, 388, 18 + phase * 42, 7 + phase * 18, -0.1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Swaying tall grass patches
  for (let i = 0; i < 24; i++) {
    const gx = ((i * 97) % (w - 80)) + 40;
    const gy = ((i * 61) % (h - 110)) + 60;
    const sway = Math.sin(t * 2.4 + i) * 3.5;
    ctx.strokeStyle = i % 2 === 0 ? '#4ade80' : '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gx - 5, gy);
    ctx.quadraticCurveTo(gx - 5 + sway, gy - 10, gx - 8 + sway, gy - 16);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + sway, gy - 12, gx + sway, gy - 19);
    ctx.moveTo(gx + 5, gy);
    ctx.quadraticCurveTo(gx + 5 + sway, gy - 10, gx + 8 + sway, gy - 16);
    ctx.stroke();
  }

  // Stylized pixel-art oak canopies along borders
  const trees = [
    [52, 65],
    [742, 74],
    [736, 392],
    [56, 170],
  ];
  for (const [tx, ty] of trees) {
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(tx, ty, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(tx - 6, ty - 7, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting sunlit pollen motes
  ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
  for (let i = 0; i < 18; i++) {
    const px = ((i * 59 + t * 18) % (w + 20)) - 10;
    const py = ((i * 41 + Math.sin(t + i) * 14) % h + h) % h;
    ctx.beginPath();
    ctx.arc(px, py, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMinecraftWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  // Voxel sky + grass biome
  const sky = ctx.createLinearGradient(0, 0, 0, 125);
  sky.addColorStop(0, '#2e6eb5');
  sky.addColorStop(1, '#60a5fa');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, 115);

  // Drifting blocky clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 220 + t * 14) % (w + 140)) - 90;
    const cy = 22 + (i % 2) * 26;
    ctx.fillRect(cx, cy, 72, 18);
    ctx.fillRect(cx + 16, cy - 10, 40, 12);
  }

  // Grass block top layer + voxel grid ground
  ctx.fillStyle = '#3c6e2f';
  ctx.fillRect(0, 108, w, 16);
  ctx.fillStyle = '#253c23';
  ctx.fillRect(0, 124, w, h - 124);

  // Subtle 32x32 voxel terrain tiles
  for (let gx = 0; gx < w; gx += 32) {
    for (let gy = 124; gy < h; gy += 32) {
      const alt = ((gx / 32 + gy / 32) % 2 === 0);
      ctx.fillStyle = alt ? 'rgba(132, 204, 22, 0.08)' : 'rgba(16, 28, 16, 0.22)';
      ctx.fillRect(gx, gy, 32, 32);
    }
  }

  // Animated water stream on right edge
  const streamX = 685;
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(streamX, 115, 48, h - 115);
  ctx.fillStyle = 'rgba(147, 197, 253, 0.35)';
  for (let y = 120; y < h; y += 28) {
    const offset = (t * 36) % 28;
    ctx.fillRect(streamX + 6, y + offset - 14, 14, 10);
    ctx.fillRect(streamX + 26, y + ((offset + 14) % 28) - 14, 14, 10);
  }

  // Blocky trees & flickering torches
  const torches = [
    [105, 165],
    [290, 390],
    [540, 175],
    [610, 395],
  ];
  for (const [tx, ty] of torches) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tx - 3, ty, 6, 16);
    const flicker = 0.7 + Math.sin(t * 14 + tx) * 0.3;
    ctx.fillStyle = `rgba(251, 146, 60, ${0.22 * flicker})`;
    ctx.beginPath();
    ctx.arc(tx, ty - 2, 24 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tx - 4, ty - 6, 8, 7);
  }

  // Voxel oak tree
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(58, 92, 16, 38);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(36, 56, 60, 40);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(46, 44, 40, 16);
}

function drawMarioWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1d4ed8');
  sky.addColorStop(0.65, '#38bdf8');
  sky.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Drifting pixel clouds
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 230 + t * 18) % (w + 140)) - 70;
    const cy = 54 + (i % 2) * 34;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 8, 22, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling green hills in background
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(160, h + 15, 165, Math.PI, 0);
  ctx.arc(540, h + 25, 200, Math.PI, 0);
  ctx.fill();

  // Ground dirt & green platform cap
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, h - 58, w, 16);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, h - 42, w, 42);

  // Decorative green Warp Pipes
  for (const px of [92, 695]) {
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2.5;
    ctx.fillRect(px, h - 108, 36, 50);
    ctx.strokeRect(px, h - 108, 36, 50);
    ctx.fillRect(px - 5, h - 120, 46, 14);
    ctx.strokeRect(px - 5, h - 120, 46, 14);
  }

  // Spinning golden coins floating in sky
  for (let i = 0; i < 5; i++) {
    const cx = 190 + i * 110;
    const cy = 76 + Math.sin(t * 2.5 + i) * 6;
    const spin = Math.max(0.22, Math.abs(Math.cos(t * 3.5 + i)));
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 9 * spin, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSonicWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  // Bright Azure Sea + Green Hill sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1d4ed8');
  sky.addColorStop(0.55, '#0ea5e9');
  sky.addColorStop(1, '#0f3b5c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Distant sparkling ocean horizon
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 195, w, 110);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 12; i++) {
    const wx = ((i * 75 + t * 28) % w);
    const wy = 212 + (i % 4) * 20;
    ctx.fillRect(wx, wy, 26, 3);
  }

  // Cascading animated waterfall on left cliff!
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(48, 120, 44, h - 120);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  for (let y = 120; y < h; y += 22) {
    const fy = y + ((t * 95) % 22);
    ctx.fillRect(54, fy - 12, 8, 12);
    ctx.fillRect(72, fy - 4, 10, 12);
  }

  // Iconic Green Hill checkered terrace
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, h - 62, w, 62);
  for (let gx = 0; gx < w; gx += 24) {
    for (let gy = h - 62; gy < h; gy += 24) {
      if ((gx / 24 + Math.floor(gy / 24)) % 2 === 0) {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(gx, gy, 24, 24);
      }
    }
  }
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, h - 76, w, 16);

  // Palm tree silhouette
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(735, h - 76);
  ctx.quadraticCurveTo(720, h - 165, 742, h - 220);
  ctx.stroke();
  ctx.fillStyle = '#16a34a';
  for (let a = 0; a < 5; a++) {
    const ang = -Math.PI + (a * Math.PI) / 4 + Math.sin(t * 2) * 0.05;
    ctx.beginPath();
    ctx.ellipse(
      742 + Math.cos(ang) * 28,
      h - 220 + Math.sin(ang) * 14,
      30,
      9,
      ang,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Spinning golden rings
  for (let i = 0; i < 4; i++) {
    const rx = 180 + i * 155;
    const ry = 82 + Math.sin(t * 2 + i) * 5;
    const scaleX = Math.max(0.25, Math.abs(Math.sin(t * 3 + i)));
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 11 * scaleX, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawRoadWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  // Sunset sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#4c1d4b');
  sky.addColorStop(0.55, '#c2410c');
  sky.addColorStop(1, '#fb923c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, 210);

  // Giant striped sunset sun
  ctx.save();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(400, 145, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c2410c';
  for (let y = 148; y < 208; y += 11) {
    ctx.fillRect(330, y, 140, 4);
  }
  ctx.restore();

  // Canyon mesas
  ctx.fillStyle = '#3b1c2a';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.lineTo(75, 130);
  ctx.lineTo(185, 130);
  ctx.lineTo(255, 210);
  ctx.lineTo(540, 210);
  ctx.lineTo(620, 120);
  ctx.lineTo(725, 120);
  ctx.lineTo(800, 210);
  ctx.closePath();
  ctx.fill();

  // Desert terrain floor
  ctx.fillStyle = '#2e1d26';
  ctx.fillRect(0, 208, w, h - 208);

  // Subtle asphalt speed lines along lower horizon
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.2)';
  ctx.lineWidth = 2;
  const dashShift = (t * 140) % 48;
  ctx.setLineDash([24, 24]);
  ctx.lineDashOffset = -dashShift;
  ctx.beginPath();
  ctx.moveTo(0, h - 28);
  ctx.lineTo(w, h - 28);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCaveWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  // Deep subterranean indigo cavern
  const bg = ctx.createRadialGradient(400, 220, 40, 400, 230, 480);
  bg.addColorStop(0, '#2a1b47');
  bg.addColorStop(0.65, '#191130');
  bg.addColorStop(1, '#0d081a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top stalactites & bottom stalagmites
  ctx.fillStyle = '#120b24';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= w; x += 50) {
    const spike = 26 + ((x * 13) % 44);
    ctx.lineTo(x + 25, spike);
    ctx.lineTo(x + 50, 8);
  }
  ctx.lineTo(w, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 55) {
    const spike = h - (24 + ((x * 17) % 38));
    ctx.lineTo(x + 27, spike);
    ctx.lineTo(x + 55, h - 6);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Glowing amethyst crystal clusters
  const crystals = [
    [76, 390, '#c084fc'],
    [720, 385, '#2dd4bf'],
    [95, 78, '#a855f7'],
    [705, 86, '#c084fc'],
  ] as const;

  for (const [cx, cy, col] of crystals) {
    const pulse = 0.65 + Math.sin(t * 2.5 + cx) * 0.35;
    ctx.save();
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.16 * pulse;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 16);
    ctx.lineTo(cx - 4, cy - 22);
    ctx.lineTo(cx + 6, cy + 16);
    ctx.moveTo(cx, cy + 16);
    ctx.lineTo(cx + 12, cy - 12);
    ctx.lineTo(cx + 18, cy + 16);
    ctx.fill();
    ctx.restore();
  }

  // Drifting bioluminescent spores
  for (let i = 0; i < 20; i++) {
    const sx = ((i * 73 + Math.sin(t * 0.8 + i) * 20) % w + w) % w;
    const sy = ((i * 53 - t * 14) % h + h) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(192, 132, 252, 0.5)' : 'rgba(45, 212, 191, 0.5)';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCyberWorld(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070b18');
  sky.addColorStop(0.55, '#0f172a');
  sky.addColorStop(1, '#13112b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Perspective neon circuit grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Skyline skyscrapers with glowing windows
  const towers = [
    [22, 175, 54],
    [88, 125, 62],
    [164, 200, 48],
    [590, 145, 58],
    [662, 105, 68],
    [742, 180, 50],
  ];
  for (const [bx, by, bw] of towers) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(bx, by, bw, h - by);
    ctx.strokeRect(bx, by, bw, h - by);

    for (let wy = by + 12; wy < h - 24; wy += 18) {
      for (let wx = bx + 10; wx < bx + bw - 12; wx += 14) {
        const lit = ((wx + wy) % 3 !== 0);
        if (lit) {
          ctx.fillStyle =
            (wx + wy) % 5 === 0 ? 'rgba(244, 114, 182, 0.4)' : 'rgba(34, 211, 238, 0.35)';
          ctx.fillRect(wx, wy, 7, 9);
        }
      }
    }
  }

  // Diagonal neon rain streaks
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 28; i++) {
    const rx = ((i * 63 + t * 90) % (w + 60)) - 30;
    const ry = ((i * 47 + t * 240) % (h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
}

