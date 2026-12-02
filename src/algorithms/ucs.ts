import type { UCSResult, UCSSnapshot } from '../types';
import { Graph } from './graph';
import { PriorityQueue } from './priorityQueue';

export function reconstructPath(
  parentMap: Map<string, string | null>,
  destination: string
): string[] {
  const path: string[] = [];
  let current: string | null | undefined = destination;
  while (current !== null && current !== undefined) {
    path.unshift(current);
    current = parentMap.has(current) ? parentMap.get(current) : null;
  }
  return path;
}

function makeUCSSnapshot(
  priorityQueue: PriorityQueue,
  bestCost: Map<string, number>,
  parent: Map<string, string | null>,
  expanded: Set<string>,
  frontier: Set<string>,
  current: string | null,
  currentCost: number | null,
  newLogs: string[],
  optimalPath: string[] | null = null
): UCSSnapshot {
  return {
    priorityQueue: priorityQueue.sortedEntries(),
    costTable: [...bestCost.entries()]
      .map(([node, cost]) => ({
        node,
        cost,
        parent: parent.get(node) === null ? 'None' : (parent.get(node) ?? 'None'),
      }))
      .sort((a, b) => a.node.localeCompare(b.node)),
    expanded: [...expanded],
    frontier: [...frontier],
    current,
    currentCost,
    newLogs,
    optimalPath,
  };
}

/**
 * Pure Uniform-Cost Search returning step-by-step execution snapshots.
 */
export function runUCS(graph: Graph, source: string, destination: string): UCSResult {
  if (!source || !destination) {
    return {
      snapshots: [],
      path: null,
      cost: null,
      expandedCount: 0,
      error: 'Source and destination are required.',
    };
  }

  const validationError = graph.validate();
  if (validationError) {
    const priorityQueue = new PriorityQueue();
    const snapshot = makeUCSSnapshot(
      priorityQueue,
      new Map(),
      new Map(),
      new Set(),
      new Set(),
      null,
      null,
      [validationError]
    );
    return {
      snapshots: [snapshot],
      path: null,
      cost: null,
      expandedCount: 0,
      error: validationError,
    };
  }

  if (!graph.adjacency.has(source) || !graph.adjacency.has(destination)) {
    return {
      snapshots: [],
      path: null,
      cost: null,
      expandedCount: 0,
      error: 'Source or destination node does not exist.',
    };
  }

  const priorityQueue = new PriorityQueue();
  const bestCost = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const expanded = new Set<string>();
  const frontier = new Set<string>();
  const snapshots: UCSSnapshot[] = [];
  let expandedCount = 0;

  bestCost.set(source, 0);
  parent.set(source, null);
  priorityQueue.insert(source, 0);
  frontier.add(source);
  snapshots.push(
    makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, null, null, [
      `Initialize priority queue with source ${source} and cost 0.`,
      `Set the best known cost of ${source} to 0.`,
    ])
  );

  while (priorityQueue.entries.length > 0) {
    const currentEntry = priorityQueue.removeLowest();
    if (!currentEntry) break;
    const current = currentEntry.node;
    const cost = currentEntry.cost;
    frontier.delete(current);

    const knownBest = bestCost.get(current);
    if (knownBest !== undefined && cost > knownBest) {
      snapshots.push(
        makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, current, cost, [
          `Skip stale entry for ${current} with cost ${cost}; current best cost is ${knownBest}.`,
        ])
      );
      continue;
    }

    expanded.add(current);
    expandedCount++;
    snapshots.push(
      makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, current, cost, [
        `Remove ${current} from the priority queue.`,
        `Expand node ${current} with cumulative cost ${cost}.`,
      ])
    );

    if (current === destination) {
      const path = reconstructPath(parent, destination);
      snapshots.push(
        makeUCSSnapshot(
          priorityQueue,
          bestCost,
          parent,
          expanded,
          frontier,
          current,
          cost,
          [
            `Destination ${destination} reached.`,
            `Reconstruct optimal path: ${path.join(' -> ')}.`,
            `Minimum total cost: ${cost}.`,
          ],
          path
        )
      );
      return { snapshots, path, cost, expandedCount, error: null };
    }

    for (const neighbor of graph.getNeighbors(current)) {
      const newCost = cost + neighbor.weight;
      const existingBest = bestCost.get(neighbor.node);
      if (existingBest === undefined || newCost < existingBest) {
        const oldCost = existingBest !== undefined ? existingBest : null;
        bestCost.set(neighbor.node, newCost);
        parent.set(neighbor.node, current);
        priorityQueue.insert(neighbor.node, newCost);
        frontier.add(neighbor.node);

        if (oldCost === null) {
          snapshots.push(
            makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, current, cost, [
              `Discover node ${neighbor.node} with cumulative cost ${newCost}.`,
            ])
          );
        } else {
          snapshots.push(
            makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, current, cost, [
              `Update ${neighbor.node} to a lower cumulative cost of ${newCost} (previously ${oldCost}).`,
            ])
          );
        }
      }
    }
  }

  snapshots.push(
    makeUCSSnapshot(priorityQueue, bestCost, parent, expanded, frontier, null, null, [
      `Priority queue is empty. No route found from ${source} to ${destination}.`,
    ])
  );
  return {
    snapshots,
    path: null,
    cost: null,
    expandedCount,
    error: `No path found from ${source} to ${destination}.`,
  };
}

