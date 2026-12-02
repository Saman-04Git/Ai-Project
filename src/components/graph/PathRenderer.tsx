import React, { useMemo, useRef } from 'react';
import { buildEdgeGeometry } from '../../engine/pathEngine';
import { useGameStore } from '../../store/useGameStore';
import type { Point, WorldId } from '../../types';
import { getWorldById } from '../../worlds';

const EDGE_PALETTES: Record<
  WorldId,
  { casing: string; inner: string; dash?: string; width: number; casingWidth: number }
> = {
  pokemon: { casing: '#78350f', inner: '#f3d59b', width: 8, casingWidth: 13 },
  minecraft: { casing: '#365314', inner: '#84cc16', width: 9, casingWidth: 14 },
  mario: { casing: '#7c2d12', inner: '#fb923c', dash: '10 6', width: 8, casingWidth: 13 },
  sonic: { casing: '#1e3a8a', inner: '#38bdf8', width: 9, casingWidth: 15 },
  road: { casing: '#18181b', inner: '#facc15', dash: '12 10', width: 3, casingWidth: 18 },
  cave: { casing: '#2e1065', inner: '#a855f7', dash: '7 5', width: 7, casingWidth: 13 },
  cyber: { casing: '#083344', inner: '#22d3ee', width: 6, casingWidth: 12 },
};

export const PathRenderer: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const positions = useGameStore((s) => s.positions);
  const source = useGameStore((s) => s.source);
  const destination = useGameStore((s) => s.destination);
  const snapshots = useGameStore((s) => s.snapshots);
  const snapshotIndex = useGameStore((s) => s.snapshotIndex);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const showEdgeLabels = useGameStore((s) => s.showEdgeLabels);
  const commitNodePosition = useGameStore((s) => s.commitNodePosition);

  const svgRef = useRef<SVGSVGElement>(null);
  const nodeGroupRefs = useRef<Map<string, SVGGElement>>(new Map());
  const edgeCasingRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const edgeInnerRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const edgeOptimalRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const edgeLabelRefs = useRef<Map<string, SVGGElement>>(new Map());

  const world = getWorldById(worldId);
  const palette = EDGE_PALETTES[worldId];
  const snapshot = snapshotIndex >= 0 ? snapshots[snapshotIndex] ?? null : null;

  const expandedSet = useMemo(
    () => new Set(snapshot ? snapshot.expanded : []),
    [snapshot]
  );
  const frontierSet = useMemo(
    () => new Set(snapshot ? snapshot.frontier : []),
    [snapshot]
  );
  const optimalPath = snapshot?.optimalPath ?? null;
  const optimalNodeSet = useMemo(() => new Set(optimalPath ?? []), [optimalPath]);

  const edgeGeometries = useMemo(() => {
    return edges.map((edge) => {
      const a = positions.get(edge.from) ?? { x: 400, y: 230 };
      const b = positions.get(edge.to) ?? { x: 400, y: 230 };
      const key = `${edge.from}|${edge.to}`;
      const geom = buildEdgeGeometry(a, b, world.pathStyle, key);

      const isOptimal =
        optimalPath !== null &&
        optimalPath.some(
          (n, i) =>
            i < optimalPath.length - 1 &&
            ((n === edge.from && optimalPath[i + 1] === edge.to) ||
              (n === edge.to && optimalPath[i + 1] === edge.from))
        );

      return { edge, key, geom, isOptimal };
    });
  }, [edges, positions, world.pathStyle, optimalPath]);

  const handleNodePointerDown = (
    node: string,
    e: React.PointerEvent<SVGGElement>
  ) => {
    if (isPlaying || e.button !== 0) return;
    e.preventDefault();
    const svg = svgRef.current;
    const group = nodeGroupRefs.current.get(node);
    if (!svg || !group) return;

    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const inv = ctm.inverse();
    const toSvgPoint = (ev: PointerEvent | React.PointerEvent): Point => {
      const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(inv);
      return { x: pt.x, y: pt.y };
    };

    const initialPos = positions.get(node) ?? { x: 400, y: 230 };
    const startPointer = toSvgPoint(e);
    let latestPointer = startPointer;
    let currentPos: Point = { ...initialPos };
    let rafId = 0;

    // Live mutable position map during drag to keep connected edges synchronized
    const livePositions = new Map<string, Point>();
    positions.forEach((pt, k) => livePositions.set(k, { ...pt }));

    group.setPointerCapture(e.pointerId);
    group.style.cursor = 'grabbing';

    const connectedEdges = edges.filter(
      (edge) => edge.from === node || edge.to === node
    );

    const applyFrame = () => {
      rafId = 0;
      const nx = Math.max(42, Math.min(758, initialPos.x + latestPointer.x - startPointer.x));
      const ny = Math.max(46, Math.min(414, initialPos.y + latestPointer.y - startPointer.y));
      currentPos = { x: nx, y: ny };
      livePositions.set(node, currentPos);

      group.setAttribute(
        'transform',
        `translate(${(nx - initialPos.x).toFixed(2)} ${(ny - initialPos.y).toFixed(2)})`
      );

      for (const edge of connectedEdges) {
        const key = `${edge.from}|${edge.to}`;
        const a = livePositions.get(edge.from);
        const b = livePositions.get(edge.to);
        if (!a || !b) continue;
        const g = buildEdgeGeometry(a, b, world.pathStyle, key);
        edgeCasingRefs.current.get(key)?.setAttribute('d', g.d);
        edgeInnerRefs.current.get(key)?.setAttribute('d', g.d);
        edgeOptimalRefs.current.get(key)?.setAttribute('d', g.d);
        const lbl = edgeLabelRefs.current.get(key);
        if (lbl) {
          lbl.setAttribute(
            'transform',
            `translate(${g.labelPoint.x.toFixed(1)} ${g.labelPoint.y.toFixed(1)})`
          );
        }
      }
    };

    const onMove = (moveEvent: PointerEvent) => {
      latestPointer = toSvgPoint(moveEvent);
      if (!rafId) rafId = requestAnimationFrame(applyFrame);
    };

    const onEnd = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        applyFrame();
      }
      group.style.cursor = 'grab';
      group.removeAttribute('transform');
      group.removeEventListener('pointermove', onMove);
      group.removeEventListener('pointerup', onEnd);
      group.removeEventListener('pointercancel', onEnd);
      commitNodePosition(node, {
        x: Math.round(currentPos.x),
        y: Math.round(currentPos.y),
      });
    };

    group.addEventListener('pointermove', onMove);
    group.addEventListener('pointerup', onEnd);
    group.addEventListener('pointercancel', onEnd);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 800 460"
      preserveAspectRatio="xMidYMid meet"
      data-testid="graph-svg"
      className="absolute inset-0 h-full w-full select-none touch-none"
      role="img"
      aria-label="Interactive weighted graph"
    >
      <defs>
        <filter id="optimalGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Curved & Stepped Edges */}
      <g>
        {edgeGeometries.map(({ key, geom, isOptimal }) => (
          <g key={key}>
            {/* Road / Bridge / Circuit outer casing */}
            <path
              ref={(el) => {
                if (el) edgeCasingRefs.current.set(key, el);
                else edgeCasingRefs.current.delete(key);
              }}
              d={geom.d}
              fill="none"
              stroke={palette.casing}
              strokeWidth={palette.casingWidth}
              strokeLinecap={worldId === 'minecraft' ? 'square' : 'round'}
              strokeLinejoin={worldId === 'minecraft' ? 'miter' : 'round'}
              opacity={0.9}
            />
            {/* Inner path texture */}
            <path
              ref={(el) => {
                if (el) edgeInnerRefs.current.set(key, el);
                else edgeInnerRefs.current.delete(key);
              }}
              d={geom.d}
              fill="none"
              stroke={isOptimal ? '#4ade80' : palette.inner}
              strokeWidth={isOptimal ? palette.width + 1 : palette.width}
              strokeDasharray={isOptimal ? undefined : palette.dash}
              strokeLinecap={worldId === 'minecraft' ? 'square' : 'round'}
              strokeLinejoin={worldId === 'minecraft' ? 'miter' : 'round'}
              opacity={isOptimal ? 0.95 : 0.78}
            />
            {/* Optimal Route Animated Flow */}
            {isOptimal && (
              <path
                ref={(el) => {
                  if (el) edgeOptimalRefs.current.set(key, el);
                  else edgeOptimalRefs.current.delete(key);
                }}
                d={geom.d}
                fill="none"
                stroke="#ffffff"
                strokeWidth={3.5}
                strokeLinecap="round"
                className="optimal-flow-dash"
                filter="url(#optimalGlow)"
              />
            )}
          </g>
        ))}
      </g>

      {/* Edge Weight Badges */}
      {showEdgeLabels && (
        <g>
          {edgeGeometries.map(({ edge, key, geom, isOptimal }) => (
            <g
              key={`lbl-${key}`}
              ref={(el) => {
                if (el) edgeLabelRefs.current.set(key, el);
                else edgeLabelRefs.current.delete(key);
              }}
              transform={`translate(${geom.labelPoint.x.toFixed(1)} ${geom.labelPoint.y.toFixed(1)})`}
              className="pointer-events-none"
            >
              <rect
                x={-16}
                y={-11}
                width={32}
                height={22}
                rx={worldId === 'minecraft' ? 3 : 9}
                fill={edge.weight < 0 ? '#7f1d1d' : isOptimal ? '#064e3b' : '#0f172a'}
                stroke={
                  edge.weight < 0
                    ? '#f87171'
                    : isOptimal
                      ? '#4ade80'
                      : world.accent
                }
                strokeWidth={1.8}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize="11.5"
                fontWeight="800"
              >
                {edge.weight}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* World-Themed Graph Nodes & Landmarks */}
      <g>
        {nodes.map((node) => {
          const pos = positions.get(node) ?? { x: 400, y: 230 };
          const isSource = node === source;
          const isDest = node === destination;
          const isCurrent = snapshot?.current === node;
          const isOptimal = optimalNodeSet.has(node);
          const isExpanded = expandedSet.has(node);
          const isFrontier = frontierSet.has(node);

          let fill = '#0f172a';
          let stroke = world.accent;
          if (isOptimal) {
            fill = '#14532d';
            stroke = '#4ade80';
          } else if (isExpanded) {
            fill = '#1e3a8a';
            stroke = '#60a5fa';
          } else if (isFrontier) {
            fill = '#78350f';
            stroke = '#fbbf24';
          }

          return (
            <g
              key={node}
              data-testid={`graph-node-${node}`}
              ref={(el) => {
                if (el) nodeGroupRefs.current.set(node, el);
                else nodeGroupRefs.current.delete(node);
              }}
              onPointerDown={(e) => handleNodePointerDown(node, e)}
              style={{ cursor: isPlaying ? 'default' : 'grab' }}
            >
              {/* Source Pulsing Ring */}
              {isSource && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={29}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={2.2}
                  strokeDasharray="5 4"
                />
              )}

              {/* Current Expanding Aura */}
              {isCurrent && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={32}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={2.6}
                  opacity={0.85}
                />
              )}

              {/* Destination Landmark Ornament */}
              {isDest && worldId === 'mario' && (
                <g transform={`translate(${pos.x + 18}, ${pos.y - 34})`}>
                  <line x1="0" y1="30" x2="0" y2="0" stroke="#e2e8f0" strokeWidth="3" />
                  <polygon points="0,0 18,7 0,14" fill="#ef4444" />
                </g>
              )}
              {isDest && worldId === 'sonic' && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={28}
                  fill="none"
                  stroke="#facc15"
                  strokeWidth={3.5}
                />
              )}
              {isDest && worldId === 'minecraft' && (
                <rect
                  x={pos.x - 6}
                  y={pos.y - 68}
                  width={12}
                  height={44}
                  fill="rgba(56, 189, 248, 0.35)"
                />
              )}

              {/* Node Base Shape per World */}
              {worldId === 'minecraft' ? (
                <rect
                  x={pos.x - 21}
                  y={pos.y - 21}
                  width={42}
                  height={42}
                  rx={4}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={3}
                />
              ) : worldId === 'cyber' ? (
                <polygon
                  points={`${pos.x},${pos.y - 24} ${pos.x + 21},${pos.y - 12} ${pos.x + 21},${pos.y + 12} ${pos.x},${pos.y + 24} ${pos.x - 21},${pos.y + 12} ${pos.x - 21},${pos.y - 12}`}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={3}
                />
              ) : worldId === 'cave' ? (
                <polygon
                  points={`${pos.x},${pos.y - 25} ${pos.x + 23},${pos.y} ${pos.x},${pos.y + 25} ${pos.x - 23},${pos.y}`}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={3}
                />
              ) : (
                <g>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={21}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={3}
                  />
                  {/* Pokéball equator line in Retro Pokémon */}
                  {worldId === 'pokemon' && (
                    <line
                      x1={pos.x - 19}
                      y1={pos.y}
                      x2={pos.x + 19}
                      y2={pos.y}
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth={2}
                    />
                  )}
                </g>
              )}

              {/* Node Name */}
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize={node.length > 3 ? '10.5' : '14'}
                fontWeight="800"
                className="pointer-events-none"
              >
                {node}
              </text>

              {/* Source / Destination Badges */}
              {isSource && (
                <g transform={`translate(${pos.x}, ${pos.y + 34})`} className="pointer-events-none">
                  <rect x={-22} y={-8} width={44} height={16} rx={6} fill="#0284c7" />
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="800"
                  >
                    START
                  </text>
                </g>
              )}
              {isDest && (
                <g transform={`translate(${pos.x}, ${pos.y + 34})`} className="pointer-events-none">
                  <rect x={-24} y={-8} width={48} height={16} rx={6} fill="#e11d48" />
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="800"
                  >
                    GOAL
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
