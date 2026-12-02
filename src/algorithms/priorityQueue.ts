import type { QueueEntry } from '../types';

/**
 * Priority queue preserving exact Uniform-Cost Search tie-breaking semantics:
 * always dequeues the lowest cumulative-cost entry, breaking ties by insertion order.
 */
export class PriorityQueue {
  entries: QueueEntry[];

  constructor() {
    this.entries = [];
  }

  insert(node: string, cost: number): void {
    this.entries.push({ node, cost });
  }

  removeLowest(): QueueEntry | null {
    if (this.entries.length === 0) return null;

    let lowestIndex = 0;
    for (let i = 1; i < this.entries.length; i++) {
      if (
        this.entries[i].cost < this.entries[lowestIndex].cost ||
        (this.entries[i].cost === this.entries[lowestIndex].cost && i < lowestIndex)
      ) {
        lowestIndex = i;
      }
    }

    return this.entries.splice(lowestIndex, 1)[0];
  }

  sortedEntries(): QueueEntry[] {
    return [...this.entries].sort((a, b) => a.cost - b.cost);
  }

  clear(): void {
    this.entries = [];
  }
}

