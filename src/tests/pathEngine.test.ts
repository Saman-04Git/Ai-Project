import { describe, expect, it } from 'vitest';
import { buildEdgeGeometry, buildRouteSampler } from '../engine/pathEngine';
import type { PathGeometryStyle, Point } from '../types';

const STYLES: PathGeometryStyle[] = [
  'winding-trail',
  'voxel-stepped',
  'platform-arc',
  'loop-curve',
  'highway-spline',
  'cavern-bridge',
  'cyber-circuit',
];

describe('PathEngine curved and stepped route geometry', () => {
  it('generates distinct valid SVG paths and sampled points for all 7 world styles', () => {
    const a: Point = { x: 150, y: 240 };
    const b: Point = { x: 460, y: 120 };
    const paths = new Set<string>();

    for (const style of STYLES) {
      const geom = buildEdgeGeometry(a, b, style, 'A|B');
      expect(geom.d.startsWith('M')).toBe(true);
      expect(geom.points.length).toBeGreaterThan(10);
      expect(geom.totalLength).toBeGreaterThan(Math.hypot(b.x - a.x, b.y - a.y) * 0.98);
      paths.add(geom.d);
    }

    expect(paths.size).toBe(STYLES.length);
  });

  it('samples multi-edge routes smoothly from start to destination along curved geometry', () => {
    const positions = new Map<string, Point>([
      ['A', { x: 150, y: 240 }],
      ['B', { x: 400, y: 120 }],
      ['D', { x: 640, y: 240 }],
    ]);

    const sampler = buildRouteSampler(['A', 'B', 'D'], positions, 'platform-arc');
    const start = sampler.sampleAtProgress(0);
    const bProgress = sampler.segmentLengths[0] / sampler.totalLength;
    const mid = sampler.sampleAtProgress(bProgress);
    const end = sampler.sampleAtProgress(1);

    expect(start.point.x).toBeCloseTo(150, 0);
    expect(start.point.y).toBeCloseTo(240, 0);
    expect(end.point.x).toBeCloseTo(640, 0);
    expect(end.point.y).toBeCloseTo(240, 0);
    // Waypoint transition lands exactly on B
    expect(mid.point.x).toBeCloseTo(400, 1);
    expect(mid.point.y).toBeCloseTo(120, 1);
  });
});
