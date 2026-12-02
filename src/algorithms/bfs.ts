import type { BFSResult } from '../types';
import { Graph } from './graph';

/**
 * Pure Breadth-First Search for baseline comparison against Uniform-Cost Search.
 */
export function runBFS(graph: Graph, source: string, destination: string): BFSResult {
  if (
    !source ||
    !destination ||
    !graph.adjacency.has(source) ||
    !graph.adjacency.has(destination)
  ) {
    return { path: null, cost: null, edges: null };
  }

  const queue: string[] = [source];
  const visited = new Set<string>([source]);
  const parent = new Map<string, string | null>([[source, null]]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === destination) break;

    for (const neighbor of graph.getNeighbors(current)) {
      if (!visited.has(neighbor.node)) {
        visited.add(neighbor.node);
        parent.set(neighbor.node, current);
        queue.push(neighbor.node);
      }
    }
  }

  if (!visited.has(destination)) {
    return { path: null, cost: null, edges: null };
  }

  const path: string[] = [];
  let current: string | null | undefined = destination;
  while (current !== null && current !== undefined) {
    path.unshift(current);
    current = parent.get(current);
  }

  let cost = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const neighbor = graph
      .getNeighbors(path[i])
      .find((entry) => entry.node === path[i + 1]);
    cost += neighbor ? neighbor.weight : 0;
  }

  return { path, cost, edges: path.length - 1 };
}

