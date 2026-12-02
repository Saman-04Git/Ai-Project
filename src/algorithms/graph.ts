import type { EdgeEntry, GraphEdge, Point } from '../types';

/**
 * Undirected weighted graph model decoupled from UI and rendering concerns.
 */
export class Graph {
  adjacency: Map<string, EdgeEntry[]>;
  positions: Map<string, Point>;

  constructor() {
    this.adjacency = new Map();
    this.positions = new Map();
  }

  clear(): void {
    this.adjacency.clear();
    this.positions.clear();
  }

  addNode(name: string, position: Point | null = null): string {
    const node = String(name).trim().toUpperCase();
    if (!node) throw new Error('Node name cannot be empty.');
    if (!/^[A-Z0-9_-]{1,8}$/.test(node)) {
      throw new Error('Use 1–8 letters, digits, underscores or hyphens.');
    }
    if (this.adjacency.has(node)) {
      throw new Error(`Node ${node} already exists.`);
    }
    this.adjacency.set(node, []);
    if (position) {
      this.positions.set(node, { ...position });
    }
    return node;
  }

  removeNode(name: string): void {
    if (!this.adjacency.has(name)) return;
    this.adjacency.delete(name);
    this.positions.delete(name);
    this.adjacency.forEach((neighbors) => {
      const filtered = neighbors.filter((entry) => entry.node !== name);
      neighbors.splice(0, neighbors.length, ...filtered);
    });
  }

  addEdge(from: string, to: string, weight: number | string): void {
    if (!this.adjacency.has(from) || !this.adjacency.has(to)) {
      throw new Error('Both edge nodes must exist.');
    }
    if (from === to) {
      throw new Error('Duplicate and self-loop edges are not allowed.');
    }
    const numericWeight = Number(weight);
    if (weight === '' || !Number.isFinite(numericWeight)) {
      throw new Error('Edge weight must be a valid number.');
    }

    // Negative weights are intentionally allowed during graph construction
    // so negative-edge presets can be loaded, inspected, and rejected by UCS validation.
    const existing = this.adjacency.get(from)?.find((entry) => entry.node === to);
    if (existing) {
      throw new Error(`Edge ${from}—${to} already exists.`);
    }

    this.adjacency.get(from)?.push({ node: to, weight: numericWeight });
    this.adjacency.get(to)?.push({ node: from, weight: numericWeight });
  }

  updateEdgeWeight(from: string, to: string, weight: number | string): void {
    if (!this.adjacency.has(from) || !this.adjacency.has(to)) {
      throw new Error('Both edge nodes must exist.');
    }
    const numericWeight = Number(weight);
    if (weight === '' || !Number.isFinite(numericWeight)) {
      throw new Error('Edge weight must be a valid number.');
    }
    const a = this.adjacency.get(from)?.find((entry) => entry.node === to);
    const b = this.adjacency.get(to)?.find((entry) => entry.node === from);
    if (!a || !b) {
      throw new Error(`Edge ${from}—${to} does not exist.`);
    }
    a.weight = numericWeight;
    b.weight = numericWeight;
  }

  removeEdge(from: string, to: string): void {
    if (!this.adjacency.has(from) || !this.adjacency.has(to)) return;
    const removeDirection = (name: string, neighbor: string) => {
      const neighbors = this.adjacency.get(name);
      if (!neighbors) return;
      const index = neighbors.findIndex((entry) => entry.node === neighbor);
      if (index !== -1) neighbors.splice(index, 1);
    };
    removeDirection(from, to);
    removeDirection(to, from);
  }

  getNeighbors(name: string): EdgeEntry[] {
    return this.adjacency.get(name) || [];
  }

  getNodes(): string[] {
    return [...this.adjacency.keys()];
  }

  getUniqueEdges(): GraphEdge[] {
    const drawn = new Set<string>();
    const edges: GraphEdge[] = [];
    this.adjacency.forEach((neighbors, from) => {
      neighbors.forEach((edge) => {
        const key = [from, edge.node].sort().join('|');
        if (drawn.has(key)) return;
        drawn.add(key);
        edges.push({ from, to: edge.node, weight: edge.weight });
      });
    });
    return edges;
  }

  setPosition(name: string, position: Point): void {
    if (this.adjacency.has(name)) {
      this.positions.set(name, { ...position });
    }
  }

  copy(): Graph {
    const copy = new Graph();
    this.adjacency.forEach((neighbors, node) => {
      copy.adjacency.set(
        node,
        neighbors.map((entry) => ({ ...entry }))
      );
      const pos = this.positions.get(node);
      if (pos) copy.positions.set(node, { ...pos });
    });
    return copy;
  }

  validate(): string | null {
    if (this.adjacency.size === 0) return 'The graph is empty.';
    for (const [, neighbors] of this.adjacency) {
      for (const entry of neighbors) {
        if (!Number.isFinite(entry.weight)) return 'Edge weight must be numeric.';
        if (entry.weight < 0) {
          return 'Uniform-Cost Search does not support negative edge weights.';
        }
      }
    }
    return null;
  }
}

