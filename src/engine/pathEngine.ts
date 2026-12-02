import type { PathGeometryStyle, Point } from '../types';

export interface EdgeGeometry {
  d: string;
  labelPoint: Point;
  points: Point[];
  totalLength: number;
  jumpZones: Array<[number, number]>;
}

export interface RouteSample {
  point: Point;
  angle: number;
  facing: 1 | -1;
  isJumping: boolean;
  isTurning: boolean;
  segmentIndex: number;
  segmentProgress: number;
}

export interface RouteSampler {
  totalLength: number;
  segmentLengths: number[];
  sampleAtProgress: (progress: number) => RouteSample;
}

const GRAPH_CENTER: Point = { x: 400, y: 230 };

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function cubicPoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function quadPoint(p0: Point, p1: Point, p2: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

function computeBowDirection(a: Point, b: Point): number {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const nx = -dy;
  const ny = dx;
  const toCenterX = mx - GRAPH_CENTER.x;
  const toCenterY = my - GRAPH_CENTER.y;
  const dot = nx * toCenterX + ny * toCenterY;
  return dot >= 0 ? 1 : -1;
}

function samplePolyline(vertices: Point[], samplesPerSeg = 12): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    const p0 = vertices[i];
    const p1 = vertices[i + 1];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      pts.push({
        x: p0.x + (p1.x - p0.x) * t,
        y: p0.y + (p1.y - p0.y) * t,
      });
    }
  }
  pts.push(vertices[vertices.length - 1]);
  return pts;
}

function computeTotalLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += dist(points[i - 1], points[i]);
  }
  return len;
}

function getPointOnPolyline(points: Point[], totalLength: number, t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || totalLength <= 0.001) return points[0];
  const target = Math.max(0, Math.min(1, t)) * totalLength;
  let acc = 0;
  for (let i = 1; i < points.length; i++) {
    const segLen = dist(points[i - 1], points[i]);
    if (acc + segLen >= target) {
      const local = segLen > 0 ? (target - acc) / segLen : 0;
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * local,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * local,
      };
    }
    acc += segLen;
  }
  return points[points.length - 1];
}

/**
 * Generates world-authentic curved or stepped SVG path geometry and dense polyline samples
 * so rendering and character traversal stay strictly synchronized.
 */
export function buildEdgeGeometry(
  a: Point,
  b: Point,
  style: PathGeometryStyle,
  edgeKey = ''
): EdgeGeometry {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / length;
  const ny = dx / length;
  const bowDir = computeBowDirection(a, b);
  const hash =
    edgeKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 2 === 0 ? 1 : -1;

  let d = '';
  let points: Point[] = [];
  const jumpZones: Array<[number, number]> = [];

  switch (style) {
    case 'voxel-stepped': {
      // Orthogonal Minecraft staircase path with crisp 90-degree voxel ledges
      const midX1 = a.x + dx * 0.35;
      const midX2 = a.x + dx * 0.68;
      const stepY = a.y + dy * 0.5;
      const vertices: Point[] = [
        a,
        { x: midX1, y: a.y },
        { x: midX1, y: stepY },
        { x: midX2, y: stepY },
        { x: midX2, y: b.y },
        b,
      ];
      d = vertices
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      points = samplePolyline(vertices, 10);
      if (Math.abs(dy) > 35) {
        jumpZones.push([0.18, 0.42], [0.58, 0.82]);
      }
      break;
    }

    case 'platform-arc': {
      // Super Mario platformer bridge with bouncy parabolic jump arc in the center
      const archLift = Math.min(72, Math.max(36, length * 0.24));
      const p1: Point = { x: a.x + dx * 0.22, y: a.y + dy * 0.14 - archLift * 0.65 };
      const p2: Point = { x: a.x + dx * 0.78, y: a.y + dy * 0.86 - archLift * 0.95 };
      d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      for (let i = 0; i <= 40; i++) {
        points.push(cubicPoint(a, p1, p2, b, i / 40));
      }
      jumpZones.push([0.2, 0.78]);
      break;
    }

    case 'loop-curve': {
      // Sonic Green Hill sweeping high-speed S-curve / banked arc
      const amp = Math.min(76, Math.max(34, length * 0.22)) * bowDir;
      const c1: Point = {
        x: a.x + dx * 0.3 + nx * amp,
        y: a.y + dy * 0.3 + ny * amp,
      };
      const c2: Point = {
        x: a.x + dx * 0.7 - nx * amp * 0.55 * hash,
        y: a.y + dy * 0.7 - ny * amp * 0.55 * hash,
      };
      d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      for (let i = 0; i <= 44; i++) {
        points.push(cubicPoint(a, c1, c2, b, i / 44));
      }
      if (length > 260) {
        jumpZones.push([0.42, 0.58]);
      }
      break;
    }

    case 'highway-spline': {
      // Road Rash sweeping canyon highway curve
      const amp = Math.min(68, Math.max(28, length * 0.19)) * bowDir;
      const ctrl: Point = {
        x: (a.x + b.x) / 2 + nx * amp,
        y: (a.y + b.y) / 2 + ny * amp,
      };
      d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      for (let i = 0; i <= 40; i++) {
        points.push(quadPoint(a, ctrl, b, i / 40));
      }
      break;
    }

    case 'cavern-bridge': {
      // Wumpus Cave angular stone bridge / chasm crossing with subtle sag
      const sag = Math.min(34, length * 0.11);
      const p1: Point = {
        x: a.x + dx * 0.28 + nx * 12 * bowDir,
        y: a.y + dy * 0.28 + sag * 0.8,
      };
      const p2: Point = {
        x: a.x + dx * 0.52 + nx * 8 * bowDir,
        y: a.y + dy * 0.52 + sag,
      };
      const p3: Point = {
        x: a.x + dx * 0.76 - nx * 10 * bowDir,
        y: a.y + dy * 0.76 + sag * 0.7,
      };
      const vertices = [a, p1, p2, p3, b];
      d = vertices
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      points = samplePolyline(vertices, 10);
      break;
    }

    case 'cyber-circuit': {
      // Cyberpunk 45-degree PCB / maglev transit trace
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      const diag = Math.min(adx, ady) * 0.55;
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;
      const p1: Point =
        adx >= ady
          ? { x: a.x + (adx - diag) * 0.5 * sx, y: a.y }
          : { x: a.x, y: a.y + (ady - diag) * 0.5 * sy };
      const p2: Point =
        adx >= ady
          ? { x: b.x - (adx - diag) * 0.5 * sx, y: b.y }
          : { x: b.x, y: b.y - (ady - diag) * 0.5 * sy };
      const vertices = [a, p1, p2, b];
      d = vertices
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      points = samplePolyline(vertices, 12);
      break;
    }

    case 'winding-trail':
    default: {
      // Retro Pokémon gentle meandering meadow trail
      const amp = Math.min(46, Math.max(20, length * 0.15)) * bowDir;
      const c1: Point = {
        x: a.x + dx * 0.33 + nx * amp,
        y: a.y + dy * 0.33 + ny * amp,
      };
      const c2: Point = {
        x: a.x + dx * 0.67 - nx * amp * 0.6,
        y: a.y + dy * 0.67 - ny * amp * 0.6,
      };
      d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      for (let i = 0; i <= 40; i++) {
        points.push(cubicPoint(a, c1, c2, b, i / 40));
      }
      break;
    }
  }

  const totalLength = computeTotalLength(points);
  const mid = getPointOnPolyline(points, totalLength, 0.5);
  const labelPoint: Point = {
    x: mid.x,
    y: mid.y - 12,
  };

  return { d, labelPoint, points, totalLength, jumpZones };
}

/**
 * Builds an arc-length parameterized multi-edge sampler so characters traverse
 * the exact curved/stepped edges rather than straight lines between nodes.
 */
export function buildRouteSampler(
  path: string[],
  positions: Map<string, Point>,
  style: PathGeometryStyle
): RouteSampler {
  if (path.length < 2) {
    const origin = positions.get(path[0]) ?? { x: 400, y: 230 };
    return {
      totalLength: 0,
      segmentLengths: [],
      sampleAtProgress: () => ({
        point: origin,
        angle: 0,
        facing: 1,
        isJumping: false,
        isTurning: false,
        segmentIndex: 0,
        segmentProgress: 0,
      }),
    };
  }

  const segments: EdgeGeometry[] = [];
  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];
    const a = positions.get(from) ?? { x: 400, y: 230 };
    const b = positions.get(to) ?? { x: 400, y: 230 };
    const geom = buildEdgeGeometry(a, b, style, `${from}|${to}`);
    segments.push(geom);
    segmentLengths.push(geom.totalLength);
    totalLength += geom.totalLength;
  }

  const sampleAtProgress = (progress: number): RouteSample => {
    const clamped = Math.max(0, Math.min(1, progress));
    if (totalLength <= 0.001) {
      const origin = positions.get(path[0]) ?? { x: 400, y: 230 };
      return {
        point: origin,
        angle: 0,
        facing: 1,
        isJumping: false,
        isTurning: false,
        segmentIndex: 0,
        segmentProgress: 0,
      };
    }

    const targetDist = clamped * totalLength;
    let acc = 0;
    let segIdx = segments.length - 1;
    let segProg = 1;

    for (let i = 0; i < segments.length; i++) {
      const segLen = segmentLengths[i];
      if (acc + segLen >= targetDist || i === segments.length - 1) {
        segIdx = i;
        segProg = segLen > 0 ? Math.max(0, Math.min(1, (targetDist - acc) / segLen)) : 0;
        break;
      }
      acc += segLen;
    }

    const geom = segments[segIdx];
    const point = getPointOnPolyline(geom.points, geom.totalLength, segProg);
    const nextPt = getPointOnPolyline(
      geom.points,
      geom.totalLength,
      Math.min(1, segProg + 0.035)
    );
    const prevPt = getPointOnPolyline(
      geom.points,
      geom.totalLength,
      Math.max(0, segProg - 0.035)
    );

    const dx = nextPt.x - prevPt.x;
    const dy = nextPt.y - prevPt.y;
    const angle = Math.atan2(dy, dx);
    const facing: 1 | -1 = dx < -0.5 ? -1 : 1;

    const isJumping = geom.jumpZones.some(
      ([start, end]) => segProg >= start && segProg <= end
    );

    // Trigger turn pose near corners or node transitions when direction flips/sharpens
    let isTurning = false;
    if (segIdx > 0 && segProg < 0.09) {
      const prevSeg = segments[segIdx - 1];
      const prevEnd = getPointOnPolyline(prevSeg.points, prevSeg.totalLength, 0.92);
      const prevTip = getPointOnPolyline(prevSeg.points, prevSeg.totalLength, 1);
      const prevAngle = Math.atan2(prevTip.y - prevEnd.y, prevTip.x - prevEnd.x);
      const delta = Math.abs(Math.atan2(Math.sin(angle - prevAngle), Math.cos(angle - prevAngle)));
      if (delta > 0.65) isTurning = true;
    }

    return {
      point,
      angle,
      facing,
      isJumping,
      isTurning,
      segmentIndex: segIdx,
      segmentProgress: segProg,
    };
  };

  return { totalLength, segmentLengths, sampleAtProgress };
}

