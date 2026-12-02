import type { AnimationClip, HeroId } from '../types';

interface PoseKinematics {
  bobY: number;
  jumpOffsetY: number;
  leanAngle: number;
  scaleX: number;
  scaleY: number;
  leftLegAngle: number;
  rightLegAngle: number;
  leftArmAngle: number;
  rightArmAngle: number;
  tailWag: number;
  blink: boolean;
  celebrate: boolean;
  failure: boolean;
  riding: boolean;
  skidTurn: boolean;
  wheelAngle: number;
  chompAngle: number;
  phase: number;
}

function computeKinematics(
  clip: AnimationClip,
  frame: number,
  totalFrames: number
): PoseKinematics {
  const t = frame / totalFrames;
  const rad = t * Math.PI * 2;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);

  const base: PoseKinematics = {
    bobY: 0,
    jumpOffsetY: 0,
    leanAngle: 0,
    scaleX: 1,
    scaleY: 1,
    leftLegAngle: 0,
    rightLegAngle: 0,
    leftArmAngle: 0,
    rightArmAngle: 0,
    tailWag: sin * 0.14,
    blink: frame === totalFrames - 2,
    celebrate: false,
    failure: false,
    riding: false,
    skidTurn: false,
    wheelAngle: rad,
    chompAngle: 0.32 + Math.abs(sin) * 0.45,
    phase: t,
  };

  switch (clip) {
    case 'idle':
      return {
        ...base,
        bobY: sin * 2.4,
        scaleY: 1 - sin * 0.025,
        scaleX: 1 + sin * 0.02,
        leftArmAngle: sin * 0.08,
        rightArmAngle: -sin * 0.08,
        chompAngle: 0.18 + Math.abs(sin) * 0.22,
      };

    case 'walk':
      return {
        ...base,
        bobY: Math.abs(sin) * -4.2,
        leanAngle: 0.07,
        leftLegAngle: sin * 0.58,
        rightLegAngle: -sin * 0.58,
        leftArmAngle: -sin * 0.48,
        rightArmAngle: sin * 0.48,
        tailWag: sin * 0.24,
        blink: false,
        chompAngle: 0.12 + Math.abs(sin) * 0.58,
      };

    case 'run':
      return {
        ...base,
        bobY: Math.abs(sin) * -6.5,
        leanAngle: 0.24,
        scaleX: 1.05,
        scaleY: 0.96,
        leftLegAngle: sin * 0.95,
        rightLegAngle: -sin * 0.95,
        leftArmAngle: -sin * 0.85,
        rightArmAngle: sin * 0.85,
        tailWag: -0.25 + sin * 0.3,
        blink: false,
        chompAngle: 0.1 + Math.abs(cos) * 0.72,
      };

    case 'jump': {
      // 0: crouch, 1-3: launch/apex arc, 4: descend, 5: landing squash
      const arc = [4, -14, -22, -20, -9, 3][frame % 6];
      const sx = [1.14, 0.9, 0.94, 0.98, 0.92, 1.15][frame % 6];
      const sy = [0.86, 1.12, 1.06, 1.02, 1.08, 0.85][frame % 6];
      return {
        ...base,
        jumpOffsetY: arc,
        scaleX: sx,
        scaleY: sy,
        leanAngle: frame >= 1 && frame <= 3 ? 0.1 : -0.05,
        leftLegAngle: frame === 0 || frame === 5 ? 0.2 : -0.55,
        rightLegAngle: frame === 0 || frame === 5 ? -0.2 : 0.65,
        leftArmAngle: frame >= 1 && frame <= 4 ? -1.15 : 0.3,
        rightArmAngle: frame >= 1 && frame <= 4 ? -1.35 : -0.3,
        blink: false,
      };
    }

    case 'turn': {
      // Skid pivot & head turn across frames
      const turnWidths = [0.86, 0.55, 0.22, -0.35, -0.78, -1.0];
      return {
        ...base,
        scaleX: turnWidths[frame % 6],
        scaleY: 0.96 + Math.abs(sin) * 0.05,
        leanAngle: -0.18,
        leftLegAngle: 0.45,
        rightLegAngle: -0.38,
        leftArmAngle: 0.55,
        rightArmAngle: -0.65,
        skidTurn: true,
        blink: false,
      };
    }

    case 'ride':
      return {
        ...base,
        riding: true,
        bobY: sin * 2.2,
        leanAngle: 0.14 + sin * 0.04,
        leftArmAngle: -0.45,
        rightArmAngle: -0.5,
        leftLegAngle: 0.35,
        rightLegAngle: 0.25,
        wheelAngle: rad * 2,
        blink: false,
      };

    case 'celebrate': {
      const hop = Math.abs(sin) * -14;
      return {
        ...base,
        celebrate: true,
        jumpOffsetY: hop,
        scaleX: 1 + (hop < -8 ? -0.04 : 0.06),
        scaleY: 1 + (hop < -8 ? 0.06 : -0.04),
        leftArmAngle: -1.45 + sin * 0.25,
        rightArmAngle: -1.45 - sin * 0.25,
        leftLegAngle: sin * 0.35,
        rightLegAngle: -sin * 0.35,
        tailWag: sin * 0.45,
        blink: false,
      };
    }

    case 'failure':
      return {
        ...base,
        failure: true,
        bobY: 4 + Math.abs(sin) * 2,
        leanAngle: -0.22 + sin * 0.06,
        scaleY: 0.9,
        scaleX: 1.07,
        leftArmAngle: 0.55 + sin * 0.15,
        rightArmAngle: 0.45 - sin * 0.15,
        leftLegAngle: -0.25,
        rightLegAngle: 0.25,
        blink: true,
      };
  }
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  jumpOffsetY: number,
  radiusX = 24
): void {
  const factor = Math.max(0.45, 1 + jumpOffsetY / 45);
  ctx.save();
  ctx.fillStyle = `rgba(8, 12, 24, ${0.32 * factor})`;
  ctx.beginPath();
  ctx.ellipse(0, 42, radiusX * factor, 6.5 * factor, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClipEffects(
  ctx: CanvasRenderingContext2D,
  k: PoseKinematics,
  accent: string
): void {
  if (k.skidTurn) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-20 - i * 8, 37 - i * 3, 5 - i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (k.celebrate) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const a = k.phase * Math.PI * 2 + (i * Math.PI) / 2;
      const sx = Math.cos(a) * 38;
      const sy = -22 + Math.sin(a * 2) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : accent;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (k.failure) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = k.phase * Math.PI * 2 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 20;
      const sy = -38 + Math.sin(a) * 5;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  rimColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.rotate(angle);
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(-r + 3, 0);
    ctx.lineTo(r - 3, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  k: PoseKinematics,
  iris = '#0f172a'
): void {
  if (k.failure) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.stroke();
    return;
  }
  if (k.blink) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function drawPikachu(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    // Hover-board mount
    ctx.save();
    ctx.translate(0, 31);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-28, -5, 56, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-18, -3, 36, 4);
    ctx.restore();
  }

  // Lightning bolt tail
  ctx.save();
  ctx.translate(-12, 10);
  ctx.rotate(-0.35 + k.tailWag);
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -8);
  ctx.lineTo(-10, -16);
  ctx.lineTo(-24, -26);
  ctx.lineTo(-15, -31);
  ctx.lineTo(-3, -19);
  ctx.lineTo(-7, -12);
  ctx.lineTo(4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs
  for (const [ox, ang] of [
    [-8, k.leftLegAngle],
    [8, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 20);
    ctx.rotate(ang);
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-5, 0, 10, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Torso & Head
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  for (const [ex, rot] of [
    [-11, -0.32 + k.tailWag * 0.4],
    [11, 0.32 - k.tailWag * 0.4],
  ] as const) {
    ctx.save();
    ctx.translate(ex, -18);
    ctx.rotate(rot);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, -18, 4.2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Head
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -11, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red cheeks (glow during celebrate)
  ctx.fillStyle = k.celebrate ? '#ff4500' : '#ef4444';
  ctx.beginPath();
  ctx.arc(-11, -7, 4.4, 0, Math.PI * 2);
  ctx.arc(11, -7, 4.4, 0, Math.PI * 2);
  ctx.fill();

  drawEye(ctx, -6, -13, 3.2, k);
  drawEye(ctx, 7, -13, 3.2, k);

  // Mouth
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (k.celebrate) {
    ctx.arc(1, -7, 4, 0, Math.PI);
  } else if (k.failure) {
    ctx.arc(1, -3, 4, Math.PI, 0);
  } else {
    ctx.moveTo(-3, -7);
    ctx.quadraticCurveTo(0.5, -4, 4, -7);
  }
  ctx.stroke();

  // Arms
  for (const [ax, ang] of [
    [-13, k.leftArmAngle],
    [13, k.rightArmAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ax, 1);
    ctx.rotate(ang);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawWumpus(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    ctx.save();
    ctx.translate(0, 26);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -10, 48, 18, 4);
    ctx.fill();
    ctx.stroke();
    drawWheel(ctx, -14, 11, 7, k.wheelAngle, '#c084fc');
    drawWheel(ctx, 14, 11, 7, k.wheelAngle, '#c084fc');
    ctx.restore();
  }

  // Legs
  for (const [ox, ang] of [
    [-10, k.leftLegAngle],
    [10, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 20);
    ctx.rotate(ang);
    ctx.fillStyle = '#7e22ce';
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-6, 0, 12, 15, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Tufted purple body
  ctx.fillStyle = '#a855f7';
  ctx.strokeStyle = '#3b0764';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-20, 22);
  ctx.lineTo(-22, -6);
  ctx.lineTo(-14, -22);
  ctx.lineTo(-4, -14);
  ctx.lineTo(4, -14);
  ctx.lineTo(14, -22);
  ctx.lineTo(22, -6);
  ctx.lineTo(20, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horns
  ctx.fillStyle = '#f3e8ff';
  for (const hx of [-13, 13]) {
    ctx.beginPath();
    ctx.moveTo(hx - 4, -16);
    ctx.lineTo(hx, -32);
    ctx.lineTo(hx + 4, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Belly patch
  ctx.fillStyle = '#d8b4fe';
  ctx.beginPath();
  ctx.ellipse(0, 10, 11, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing Eyes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-7, -6, 5, 0, Math.PI * 2);
  ctx.arc(8, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  drawEye(ctx, -6.5, -6, 2.6, k, '#1e1b4b');
  drawEye(ctx, 8.5, -6, 2.6, k, '#1e1b4b');

  // Fangs grin
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.roundRect(-9, 1, 18, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-6, 1);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-2, 1);
  ctx.moveTo(2, 1);
  ctx.lineTo(4, 6);
  ctx.lineTo(6, 1);
  ctx.fill();

  // Clawed arms
  for (const [ax, ang] of [
    [-19, k.leftArmAngle],
    [19, k.rightArmAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ax, 0);
    ctx.rotate(ang);
    ctx.fillStyle = '#9333ea';
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-5, 0, 10, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawMario(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    ctx.save();
    ctx.translate(0, 26);
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24, -6, 48, 14, 6);
    ctx.fill();
    ctx.stroke();
    drawWheel(ctx, -15, 10, 8, k.wheelAngle, '#facc15');
    drawWheel(ctx, 15, 10, 8, k.wheelAngle, '#facc15');
    ctx.restore();
  }

  // Legs + brown boots
  for (const [ox, ang] of [
    [-7, k.leftLegAngle],
    [7, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 16);
    ctx.rotate(ang);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-5, 0, 10, 12);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-5, 10, 13, 8, 3);
    ctx.fill();
    ctx.restore();
  }

  // Torso (red shirt + blue overalls)
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-13, -3, 26, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-11, 4, 22, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(-6, 7, 2.2, 0, Math.PI * 2);
  ctx.arc(6, 7, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#fcd5b5';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nose & Mustache
  ctx.fillStyle = '#f5b895';
  ctx.beginPath();
  ctx.arc(7, -12, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f2314';
  ctx.beginPath();
  ctx.ellipse(3, -8, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  drawEye(ctx, -3, -14.5, 2.3, k);
  drawEye(ctx, 5, -14.5, 2.3, k);

  // Red cap
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -21, 13.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-10, -23, 26, 4.5);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(2, -27, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Gloved arms
  for (const [ax, ang] of [
    [-13, k.leftArmAngle],
    [13, k.rightArmAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ax, 0);
    ctx.rotate(ang);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-3.5, 0, 7, 11);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawSteve(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    ctx.save();
    ctx.translate(0, 26);
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-24, -10, 48, 18);
    ctx.strokeRect(-24, -10, 48, 18);
    drawWheel(ctx, -14, 11, 6, k.wheelAngle, '#94a3b8');
    drawWheel(ctx, 14, 11, 6, k.wheelAngle, '#94a3b8');
    ctx.restore();
  }

  // Blocky legs
  for (const [ox, ang] of [
    [-6, k.leftLegAngle],
    [6, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 16);
    ctx.rotate(ang);
    ctx.fillStyle = '#3730a3';
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-5, 0, 10, 16);
    ctx.strokeRect(-5, 0, 10, 16);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-5, 13, 10, 4);
    ctx.restore();
  }

  // Teal voxel torso
  ctx.fillStyle = '#06b6d4';
  ctx.strokeStyle = '#164e63';
  ctx.lineWidth = 2;
  ctx.fillRect(-12, -4, 24, 21);
  ctx.strokeRect(-12, -4, 24, 21);

  // Voxel head
  ctx.fillStyle = '#d9a77b';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.fillRect(-12, -28, 24, 24);
  ctx.strokeRect(-12, -28, 24, 24);

  // Brown hair
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-12, -28, 24, 7);
  ctx.fillRect(-12, -22, 4, 5);
  ctx.fillRect(8, -22, 4, 5);

  // Pixel eyes
  if (k.failure) {
    drawEye(ctx, -5, -16, 2.5, k);
    drawEye(ctx, 5, -16, 2.5, k);
  } else if (k.blink) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-8, -17, 5, 2);
    ctx.fillRect(3, -17, 5, 2);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8, -18, 5, 3);
    ctx.fillRect(3, -18, 5, 3);
    ctx.fillStyle = '#4f46e5';
    ctx.fillRect(-6, -18, 3, 3);
    ctx.fillRect(5, -18, 3, 3);
  }
  // Beard/mouth
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(-5, -10, 10, 3);

  // Arms + Diamond Pickaxe on right arm!
  ctx.save();
  ctx.translate(-15, -2);
  ctx.rotate(k.leftArmAngle);
  ctx.fillStyle = '#0891b2';
  ctx.fillRect(-3.5, 0, 7, 7);
  ctx.fillStyle = '#d9a77b';
  ctx.fillRect(-3.5, 7, 7, 10);
  ctx.restore();

  ctx.save();
  ctx.translate(15, -2);
  ctx.rotate(k.rightArmAngle);
  ctx.fillStyle = '#0891b2';
  ctx.fillRect(-3.5, 0, 7, 7);
  ctx.fillStyle = '#d9a77b';
  ctx.fillRect(-3.5, 7, 7, 10);
  // Pickaxe
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(14, 4);
  ctx.stroke();
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(9, -2);
  ctx.quadraticCurveTo(16, 3, 17, 11);
  ctx.stroke();
  ctx.restore();
}

function drawSonic(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    // Extreme Gear hoverboard
    ctx.save();
    ctx.translate(0, 30);
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(20, -4);
    ctx.lineTo(30, 3);
    ctx.lineTo(-22, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Power sneakers & legs
  for (const [ox, ang] of [
    [-6, k.leftLegAngle],
    [6, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 16);
    ctx.rotate(ang);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-3, 0, 6, 11);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-5, 9, 14, 8, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, 12, 12, 2.5);
    ctx.restore();
  }

  // Blue torso + peach belly
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 6, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.ellipse(2, 7, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spiky quills + Head
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.lineTo(-26, -18);
  ctx.lineTo(-14, -10);
  ctx.lineTo(-28, -4);
  ctx.lineTo(-12, 0);
  ctx.arc(0, -12, 14, Math.PI * 0.75, Math.PI * 2.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Peach muzzle
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.ellipse(5, -7, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Conjoined Sonic eye sclera + green iris
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(3, -14, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  drawEye(ctx, 1, -14, 2.5, k, '#16a34a');
  drawEye(ctx, 7, -14, 2.5, k, '#16a34a');

  // Nose
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(13, -10, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Arms (gloved)
  for (const [ax, ang] of [
    [-10, k.leftArmAngle],
    [10, k.rightArmAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ax, 1);
    ctx.rotate(ang);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-2.5, 0, 5, 11);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawPacMan(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  if (k.riding) {
    ctx.save();
    ctx.translate(0, 27);
    ctx.fillStyle = '#3b82f6';
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -6, 48, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Arcade boots
  for (const [ox, ang] of [
    [-7, k.leftLegAngle],
    [7, k.rightLegAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ox, 17);
    ctx.rotate(ang);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-5, 6, 13, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Iconic chomping yellow sphere
  const mouth = k.failure ? 0.1 : k.chompAngle;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 21, mouth, Math.PI * 2 - mouth);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawEye(ctx, 4, -10, 3.2, k);

  // Red gloves
  for (const [ax, ang] of [
    [-16, k.leftArmAngle],
    [14, k.rightArmAngle],
  ] as const) {
    ctx.save();
    ctx.translate(ax, 3);
    ctx.rotate(ang);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawRider(ctx: CanvasRenderingContext2D, k: PoseKinematics): void {
  // Sport motorcycle always visible in ride/run/idle/jump/celebrate, tilted on failure
  const wheelSpin = k.wheelAngle;
  drawWheel(ctx, -19, 25, 11, wheelSpin, '#fb923c');
  drawWheel(ctx, 20, 25, 11, wheelSpin, '#fb923c');

  // Exhaust flame when running or riding
  if (k.riding || k.leanAngle > 0.15 || k.celebrate) {
    ctx.save();
    ctx.fillStyle = k.phase % 0.34 < 0.17 ? '#facc15' : '#f97316';
    ctx.beginPath();
    ctx.moveTo(-29, 20);
    ctx.lineTo(-42 - (k.phase * 10) % 8, 22);
    ctx.lineTo(-29, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Bike fairing & frame
  ctx.fillStyle = '#fb923c';
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-24, 18);
  ctx.lineTo(-8, 4);
  ctx.lineTo(14, 3);
  ctx.lineTo(26, 17);
  ctx.lineTo(12, 23);
  ctx.lineTo(-14, 23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Racer torso
  ctx.save();
  ctx.translate(-2, 4);
  ctx.rotate(0.2 + k.leanAngle * 0.4);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-8, -14, 15, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Arm reaching handlebars (or raised in celebration!)
  ctx.save();
  ctx.translate(4, -10);
  ctx.rotate(k.celebrate ? -1.4 : 0.25);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.roundRect(0, -3, 14, 6, 3);
  ctx.fill();
  ctx.restore();

  // Helmet & Visor
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(2, -22, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = k.failure ? '#ef4444' : '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(2, -26, 10, 7, 3);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders a single character animation frame centered inside a 128x128 cell.
 */
export function drawCharacterFrame(
  ctx: CanvasRenderingContext2D,
  heroId: HeroId,
  clip: AnimationClip,
  frame: number,
  totalFrames = 6,
  centerX = 64,
  centerY = 74
): void {
  const k = computeKinematics(clip, frame, totalFrames);

  ctx.save();
  ctx.translate(centerX, centerY);

  drawGroundShadow(ctx, k.jumpOffsetY, heroId === 'rider' ? 30 : 21);

  ctx.translate(0, k.bobY + k.jumpOffsetY);
  ctx.rotate(k.leanAngle);
  ctx.scale(k.scaleX, k.scaleY);

  switch (heroId) {
    case 'pikachu':
      drawPikachu(ctx, k);
      break;
    case 'wumpus':
      drawWumpus(ctx, k);
      break;
    case 'mario':
      drawMario(ctx, k);
      break;
    case 'steve':
      drawSteve(ctx, k);
      break;
    case 'sonic':
      drawSonic(ctx, k);
      break;
    case 'pacman':
      drawPacMan(ctx, k);
      break;
    case 'rider':
      drawRider(ctx, k);
      break;
  }

  drawClipEffects(ctx, k, '#67e8f9');
  ctx.restore();
}
