export interface Point {
  x: number;
  y: number;
}

export interface EdgeEntry {
  node: string;
  weight: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
}

export interface QueueEntry {
  node: string;
  cost: number;
}

export interface CostTableRow {
  node: string;
  cost: number;
  parent: string;
}

export interface UCSSnapshot {
  priorityQueue: QueueEntry[];
  costTable: CostTableRow[];
  expanded: string[];
  frontier: string[];
  current: string | null;
  currentCost: number | null;
  newLogs: string[];
  optimalPath: string[] | null;
}

export interface UCSResult {
  snapshots: UCSSnapshot[];
  path: string[] | null;
  cost: number | null;
  expandedCount: number;
  error: string | null;
}

export interface BFSResult {
  path: string[] | null;
  cost: number | null;
  edges: number | null;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  nodes: string[];
  edges: [string, string, number][];
  source: string;
  destination: string;
  positions?: Record<string, Point>;
}

export type HeroId =
  | 'pikachu'
  | 'wumpus'
  | 'mario'
  | 'steve'
  | 'sonic'
  | 'pacman'
  | 'rider';

export type AnimationClip =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'turn'
  | 'ride'
  | 'celebrate'
  | 'failure';

export type WorldId =
  | 'pokemon'
  | 'minecraft'
  | 'mario'
  | 'sonic'
  | 'road'
  | 'cave'
  | 'cyber';

export type PathGeometryStyle =
  | 'winding-trail'
  | 'voxel-stepped'
  | 'platform-arc'
  | 'loop-curve'
  | 'highway-spline'
  | 'cavern-bridge'
  | 'cyber-circuit';

export interface HeroDefinition {
  id: HeroId;
  name: string;
  title: string;
  tagline: string;
  accent: string;
  secondaryAccent: string;
  preferredClip: AnimationClip;
  speedMultiplier: number;
  spriteSheetUrl: string;
  stats: {
    agility: number;
    stamina: number;
    focus: number;
  };
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  subtitle: string;
  description: string;
  accent: string;
  secondaryAccent: string;
  bgColor: string;
  surfaceColor: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  pathStyle: PathGeometryStyle;
  defaultTravelClip: 'walk' | 'run' | 'ride';
  checkpointLabel: string;
  destinationLabel: string;
  hudFontStyle: string;
  victoryTitle: string;
}

export type AppScreen = 'landing' | 'characters' | 'worlds' | 'arena';

export type InspectorTab = 'queue' | 'costs' | 'compare';

