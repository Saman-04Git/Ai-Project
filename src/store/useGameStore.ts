import { create } from 'zustand';
import { runBFS } from '../algorithms/bfs';
import { Graph } from '../algorithms/graph';
import { TEST_CASES } from '../algorithms/testCases';
import { runUCS } from '../algorithms/ucs';
import type {
  AppScreen,
  BFSResult,
  GraphEdge,
  HeroId,
  InspectorTab,
  Point,
  UCSResult,
  UCSSnapshot,
  WorldId,
} from '../types';

export interface ToastMessage {
  id: number;
  text: string;
  isError: boolean;
}

interface GameState {
  screen: AppScreen;
  heroId: HeroId;
  worldId: WorldId;
  presentationMode: boolean;
  settingsOpen: boolean;
  victoryModalOpen: boolean;

  // Drawers
  missionOpen: boolean;
  editorOpen: boolean;
  inspectorOpen: boolean;
  inspectorTab: InspectorTab;
  adventureOpen: boolean;

  // Settings
  soundEnabled: boolean;
  particlesEnabled: boolean;
  showEdgeLabels: boolean;
  reducedMotion: boolean;

  // Graph & scenario
  graph: Graph;
  graphRevision: number;
  scenarioIndex: number | null;
  nodes: string[];
  edges: GraphEdge[];
  positions: Map<string, Point>;
  source: string;
  destination: string;

  // Search execution & playback
  executionResult: UCSResult | null;
  bfsComparison: BFSResult;
  ucsComparison: UCSResult | null;
  snapshots: UCSSnapshot[];
  snapshotIndex: number;
  isPlaying: boolean;
  journeyStatus: 'idle' | 'animating' | 'completed' | 'skipped';
  speedMs: number;
  logs: string[];

  toast: ToastMessage | null;

  // Actions
  setScreen: (screen: AppScreen) => void;
  setHeroId: (heroId: HeroId) => void;
  setWorldId: (worldId: WorldId) => void;
  togglePresentationMode: (force?: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setVictoryModalOpen: (open: boolean) => void;

  setMissionOpen: (open: boolean) => void;
  setEditorOpen: (open: boolean) => void;
  setInspectorOpen: (open: boolean) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setAdventureOpen: (open: boolean) => void;

  updateSetting: (
    key: 'soundEnabled' | 'particlesEnabled' | 'showEdgeLabels' | 'reducedMotion',
    value: boolean
  ) => void;

  loadScenario: (index: number) => void;
  setSource: (source: string) => void;
  setDestination: (destination: string) => void;
  addNode: (name: string) => void;
  removeNode: (name: string) => void;
  addEdge: (from: string, to: string, weight: string | number) => void;
  removeEdge: (from: string, to: string) => void;
  clearGraph: () => void;
  commitNodePosition: (node: string, pos: Point) => void;

  runSearch: () => void;
  play: () => void;
  pause: () => void;
  nextStep: () => void;
  completeJourney: () => void;
  prevStep: () => void;
  seekStep: (index: number) => void;
  restartSearch: () => void;
  skipToResult: () => void;
  setSpeedMs: (ms: number) => void;
  clearLogs: () => void;
  showToast: (text: string, isError?: boolean) => void;
  clearToast: () => void;
}

function buildGraphFromScenario(index: number): {
  graph: Graph;
  source: string;
  destination: string;
} {
  const scenario = TEST_CASES[index] ?? TEST_CASES[0];
  const g = new Graph();
  scenario.nodes.forEach((node, i) => {
    const pos = scenario.positions?.[node] ?? {
      x: 400 + Math.cos(i) * 230,
      y: 230 + Math.sin(i) * 145,
    };
    g.addNode(node, pos);
  });
  scenario.edges.forEach(([from, to, weight]) => g.addEdge(from, to, weight));
  return { graph: g, source: scenario.source, destination: scenario.destination };
}

function syncGraphSnapshot(graph: Graph, source: string, destination: string) {
  const nodes = graph.getNodes();
  const edges = graph.getUniqueEdges();
  const positions = new Map<string, Point>();
  graph.positions.forEach((pt, k) => positions.set(k, { ...pt }));
  const bfsComparison =
    source && destination
      ? runBFS(graph, source, destination)
      : { path: null, cost: null, edges: null };
  const ucsComparison =
    source && destination ? runUCS(graph, source, destination) : null;
  return { nodes, edges, positions, bfsComparison, ucsComparison };
}

const initial = buildGraphFromScenario(0);
const initialSync = syncGraphSnapshot(initial.graph, initial.source, initial.destination);

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'landing',
  heroId: 'pikachu',
  worldId: 'pokemon',
  presentationMode: false,
  settingsOpen: false,
  victoryModalOpen: false,

  missionOpen: true,
  editorOpen: false,
  inspectorOpen: true,
  inspectorTab: 'queue',
  adventureOpen: false,

  soundEnabled: false,
  particlesEnabled: true,
  showEdgeLabels: true,
  reducedMotion: false,

  graph: initial.graph,
  graphRevision: 1,
  scenarioIndex: 0,
  nodes: initialSync.nodes,
  edges: initialSync.edges,
  positions: initialSync.positions,
  source: initial.source,
  destination: initial.destination,

  executionResult: null,
  bfsComparison: initialSync.bfsComparison,
  ucsComparison: initialSync.ucsComparison,
  snapshots: [],
  snapshotIndex: -1,
  isPlaying: false,
  journeyStatus: 'idle',
  speedMs: 850,
  logs: [],
  toast: null,

  setScreen: (screen) => set({ screen }),
  setHeroId: (heroId) => set({ heroId }),
  setWorldId: (worldId) => set({ worldId }),
  togglePresentationMode: (force) =>
    set((s) => ({
      presentationMode: typeof force === 'boolean' ? force : !s.presentationMode,
    })),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setVictoryModalOpen: (victoryModalOpen) => set({ victoryModalOpen }),

  setMissionOpen: (missionOpen) => set({ missionOpen }),
  setEditorOpen: (editorOpen) => set({ editorOpen }),
  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  setAdventureOpen: (adventureOpen) => set({ adventureOpen }),

  updateSetting: (key, value) => set({ [key]: value } as Partial<GameState>),

  loadScenario: (index) => {
    const built = buildGraphFromScenario(index);
    const synced = syncGraphSnapshot(built.graph, built.source, built.destination);
    set((s) => ({
      graph: built.graph,
      graphRevision: s.graphRevision + 1,
      scenarioIndex: index,
      source: built.source,
      destination: built.destination,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
    get().showToast(`Loaded: ${TEST_CASES[index]?.name ?? 'Scenario'}`, false);
  },

  setSource: (source) => {
    const { graph, destination } = get();
    const synced = syncGraphSnapshot(graph, source, destination);
    set({
      source,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    });
  },

  setDestination: (destination) => {
    const { graph, source } = get();
    const synced = syncGraphSnapshot(graph, source, destination);
    set({
      destination,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    });
  },

  addNode: (name) => {
    const { graph, source, destination } = get();
    const count = graph.getNodes().length;
    const angle = count * 1.15;
    const pos: Point = {
      x: Math.round(400 + Math.cos(angle) * 210),
      y: Math.round(230 + Math.sin(angle) * 135),
    };
    const added = graph.addNode(name, pos);
    const nextSource = source || added;
    const nextDest = destination || added;
    const synced = syncGraphSnapshot(graph, nextSource, nextDest);
    set((s) => ({
      graphRevision: s.graphRevision + 1,
      scenarioIndex: null,
      source: nextSource,
      destination: nextDest,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
    get().showToast(`Added node ${added}`, false);
  },

  removeNode: (name) => {
    const { graph, source, destination } = get();
    graph.removeNode(name);
    const remaining = graph.getNodes();
    const nextSource = remaining.includes(source) ? source : (remaining[0] ?? '');
    const nextDest = remaining.includes(destination)
      ? destination
      : (remaining[remaining.length - 1] ?? '');
    const synced = syncGraphSnapshot(graph, nextSource, nextDest);
    set((s) => ({
      graphRevision: s.graphRevision + 1,
      scenarioIndex: null,
      source: nextSource,
      destination: nextDest,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
  },

  addEdge: (from, to, weight) => {
    const { graph, source, destination } = get();
    graph.addEdge(from, to, weight);
    const synced = syncGraphSnapshot(graph, source, destination);
    set((s) => ({
      graphRevision: s.graphRevision + 1,
      scenarioIndex: null,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
    get().showToast(`Connected ${from} — ${to} (${weight})`, false);
  },

  removeEdge: (from, to) => {
    const { graph, source, destination } = get();
    graph.removeEdge(from, to);
    const synced = syncGraphSnapshot(graph, source, destination);
    set((s) => ({
      graphRevision: s.graphRevision + 1,
      scenarioIndex: null,
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
  },

  clearGraph: () => {
    const { graph } = get();
    graph.clear();
    const synced = syncGraphSnapshot(graph, '', '');
    set((s) => ({
      graphRevision: s.graphRevision + 1,
      scenarioIndex: null,
      source: '',
      destination: '',
      ...synced,
      executionResult: null,
      snapshots: [],
      snapshotIndex: -1,
      isPlaying: false,
      journeyStatus: 'idle',
      logs: [],
      victoryModalOpen: false,
    }));
  },

  commitNodePosition: (node, pos) => {
    const { graph } = get();
    graph.setPosition(node, pos);
    const positions = new Map<string, Point>();
    graph.positions.forEach((pt, k) => positions.set(k, { ...pt }));
    set((s) => ({ positions, graphRevision: s.graphRevision + 1 }));
  },

  runSearch: () => {
    const { graph, source, destination } = get();
    if (!source || !destination) {
      get().showToast('Please select a source and destination.');
      return;
    }
    if (graph.adjacency.size === 0) {
      get().showToast('The graph is empty.');
      return;
    }

    const result = runUCS(graph, source, destination);
    const snapshots = result.snapshots;
    const firstLogs = snapshots[0]?.newLogs ?? [];
    const singleStepDone = snapshots.length <= 1;

    set({
      executionResult: result,
      snapshots,
      snapshotIndex: snapshots.length > 0 ? 0 : -1,
      isPlaying: !singleStepDone,
      journeyStatus: singleStepDone && result.path ? 'animating' : 'idle',
      logs: firstLogs,
      victoryModalOpen: singleStepDone && !result.path,
    });
  },

  play: () => {
    const { snapshots, snapshotIndex, executionResult } = get();
    if (!snapshots.length) {
      get().runSearch();
      return;
    }
    if (snapshotIndex >= snapshots.length - 1) {
      set({
        snapshotIndex: 0,
        logs: snapshots[0]?.newLogs ?? [],
        isPlaying: snapshots.length > 1,
        journeyStatus:
          snapshots.length <= 1 && executionResult?.path ? 'animating' : 'idle',
        victoryModalOpen: false,
      });
      return;
    }
    set({ isPlaying: true, victoryModalOpen: false });
  },

  pause: () => set({ isPlaying: false }),

  nextStep: () => {
    const { snapshots, snapshotIndex, journeyStatus, executionResult } = get();
    if (!snapshots.length) {
      get().runSearch();
      return;
    }
    if (snapshotIndex >= snapshots.length - 1) {
      if (journeyStatus === 'animating') return;
      set({ isPlaying: false, victoryModalOpen: true });
      return;
    }
    const nextIdx = snapshotIndex + 1;
    const nextLogs = snapshots
      .slice(0, nextIdx + 1)
      .flatMap((snap) => snap.newLogs);
    const finished = nextIdx >= snapshots.length - 1;
    set({
      snapshotIndex: nextIdx,
      logs: nextLogs,
      isPlaying: finished ? false : get().isPlaying,
      journeyStatus: finished && executionResult?.path ? 'animating' : get().journeyStatus,
      victoryModalOpen: finished && !executionResult?.path ? true : get().victoryModalOpen,
    });
  },

  completeJourney: () =>
    set((s) =>
      s.journeyStatus === 'animating'
        ? { journeyStatus: 'completed', victoryModalOpen: true }
        : s
    ),

  prevStep: () => {
    const { snapshots, snapshotIndex } = get();
    if (!snapshots.length || snapshotIndex <= 0) return;
    const prevIdx = snapshotIndex - 1;
    const logs = snapshots
      .slice(0, prevIdx + 1)
      .flatMap((snap) => snap.newLogs);
    set({
      snapshotIndex: prevIdx,
      logs,
      isPlaying: false,
      journeyStatus: 'idle',
      victoryModalOpen: false,
    });
  },

  seekStep: (index) => {
    const { snapshots, executionResult } = get();
    if (!snapshots.length) return;
    const clamped = Math.max(0, Math.min(index, snapshots.length - 1));
    const logs = snapshots
      .slice(0, clamped + 1)
      .flatMap((snap) => snap.newLogs);
    const finished = clamped >= snapshots.length - 1;
    set({
      snapshotIndex: clamped,
      logs,
      isPlaying: false,
      journeyStatus: finished && executionResult?.path ? 'animating' : 'idle',
      victoryModalOpen: finished && !executionResult?.path,
    });
  },

  restartSearch: () => {
    const { snapshots } = get();
    if (!snapshots.length) return;
    set({
      snapshotIndex: 0,
      logs: snapshots[0]?.newLogs ?? [],
      isPlaying: false,
      journeyStatus: 'idle',
      victoryModalOpen: false,
    });
  },

  skipToResult: () => {
    const { snapshots } = get();
    if (!snapshots.length) {
      get().runSearch();
      const updated = get().snapshots;
      if (!updated.length) return;
      const last = updated.length - 1;
      set({
        snapshotIndex: last,
        logs: updated.flatMap((s) => s.newLogs),
        isPlaying: false,
        journeyStatus: 'skipped',
        victoryModalOpen: true,
      });
      return;
    }
    const last = snapshots.length - 1;
    set({
      snapshotIndex: last,
      logs: snapshots.flatMap((s) => s.newLogs),
      isPlaying: false,
      journeyStatus: 'skipped',
      victoryModalOpen: true,
    });
  },

  setSpeedMs: (speedMs) => set({ speedMs }),
  clearLogs: () => set({ logs: [] }),
  showToast: (text, isError = true) =>
    set({ toast: { id: Date.now(), text, isError } }),
  clearToast: () => set({ toast: null }),
}));

