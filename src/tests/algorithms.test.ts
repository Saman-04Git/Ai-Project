import { describe, expect, it } from 'vitest';
import { runBFS } from '../algorithms/bfs';
import { Graph } from '../algorithms/graph';
import { PriorityQueue } from '../algorithms/priorityQueue';
import { TEST_CASES } from '../algorithms/testCases';
import { runUCS } from '../algorithms/ucs';

function buildScenarioGraph(index: number): { graph: Graph; source: string; destination: string } {
  const sc = TEST_CASES[index];
  const g = new Graph();
  sc.nodes.forEach((n, i) => g.addNode(n, sc.positions?.[n] ?? { x: i * 100, y: 100 }));
  sc.edges.forEach(([u, v, w]) => g.addEdge(u, v, w));
  return { graph: g, source: sc.source, destination: sc.destination };
}

describe('PriorityQueue', () => {
  it('removes lowest cost entry and preserves insertion-order tie-breaking', () => {
    const pq = new PriorityQueue();
    pq.insert('C', 5);
    pq.insert('A', 2);
    pq.insert('B', 2);
    expect(pq.removeLowest()).toEqual({ node: 'A', cost: 2 });
    expect(pq.removeLowest()).toEqual({ node: 'B', cost: 2 });
    expect(pq.removeLowest()).toEqual({ node: 'C', cost: 5 });
    expect(pq.removeLowest()).toBeNull();
  });
});

describe('Uniform-Cost Search & BFS Comparison', () => {
  it('1 - Expensive Direct Route: UCS selects A->B->D (cost 5) while BFS picks A->D (cost 10)', () => {
    const { graph, source, destination } = buildScenarioGraph(0);
    const ucs = runUCS(graph, source, destination);
    const bfs = runBFS(graph, source, destination);

    expect(ucs.error).toBeNull();
    expect(ucs.path).toEqual(['A', 'B', 'D']);
    expect(ucs.cost).toBe(5);
    expect(bfs.path).toEqual(['A', 'D']);
    expect(bfs.cost).toBe(10);
  });

  it('2 - Equal-Cost Routes: finds optimal route with cost 5', () => {
    const { graph, source, destination } = buildScenarioGraph(1);
    const ucs = runUCS(graph, source, destination);
    expect(ucs.error).toBeNull();
    expect(ucs.cost).toBe(5);
    expect(ucs.path?.length).toBe(3);
  });

  it('3 - Disconnected Graph: returns clean error when no path exists', () => {
    const { graph, source, destination } = buildScenarioGraph(2);
    const ucs = runUCS(graph, source, destination);
    const bfs = runBFS(graph, source, destination);

    expect(ucs.path).toBeNull();
    expect(ucs.error).toContain('No path found');
    expect(bfs.path).toBeNull();
  });

  it('4 - Zero-Cost Edge: takes zero-cost hop A->B->C for cost 2', () => {
    const { graph, source, destination } = buildScenarioGraph(3);
    const ucs = runUCS(graph, source, destination);

    expect(ucs.error).toBeNull();
    expect(ucs.path).toEqual(['A', 'B', 'C']);
    expect(ucs.cost).toBe(2);
  });

  it('5 - Negative Edge Weight: rejects negative edges during validation', () => {
    const { graph, source, destination } = buildScenarioGraph(4);
    const ucs = runUCS(graph, source, destination);

    expect(ucs.path).toBeNull();
    expect(ucs.error).toBe('Uniform-Cost Search does not support negative edge weights.');
    expect(ucs.snapshots.length).toBe(1);
  });

  it('6 - Stale Queue Entry: relaxes B from 10 to 3 via C, arrives at D with cost 23, and logs stale skip', () => {
    const { graph, source, destination } = buildScenarioGraph(5);
    const ucs = runUCS(graph, source, destination);

    expect(ucs.error).toBeNull();
    expect(ucs.path).toEqual(['A', 'C', 'B', 'D']);
    expect(ucs.cost).toBe(23);
    const allLogs = ucs.snapshots.flatMap((s) => s.newLogs);
    expect(allLogs.some((line) => line.includes('Skip stale entry for B with cost 10'))).toBe(
      true
    );
  });

  it('7 - Multi-Hop Expedition: UCS beats BFS across 4 hops', () => {
    const { graph, source, destination } = buildScenarioGraph(6);
    const ucs = runUCS(graph, source, destination);
    const bfs = runBFS(graph, source, destination);

    expect(ucs.error).toBeNull();
    expect(ucs.cost).toBe(14);
    expect(ucs.path).toEqual(['START', 'VALLEY', 'BRIDGE', 'PEAK', 'GOAL']);
    expect(bfs.cost).toBeGreaterThan(14);
  });

  it('Graph mutations validate node names, duplicates, and self-loops', () => {
    const g = new Graph();
    g.addNode('a');
    g.addNode('b');
    expect(() => g.addNode('A')).toThrow();
    expect(() => g.addEdge('A', 'A', 2)).toThrow();
    g.addEdge('A', 'B', 7);
    expect(() => g.addEdge('A', 'B', 3)).toThrow();
    g.removeEdge('A', 'B');
    expect(g.getNeighbors('A')).toHaveLength(0);
  });
});

