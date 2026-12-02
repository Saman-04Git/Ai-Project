import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '../store/useGameStore';

describe('journey and victory synchronization', () => {
  beforeEach(() => {
    useGameStore.getState().loadScenario(0);
  });

  it('waits for journey completion after the final successful search snapshot', () => {
    const store = useGameStore.getState();
    store.runSearch();

    expect(useGameStore.getState().executionResult?.path).toEqual(['A', 'B', 'D']);
    expect(useGameStore.getState().journeyStatus).toBe('idle');
    expect(useGameStore.getState().victoryModalOpen).toBe(false);

    while (
      useGameStore.getState().snapshotIndex <
      useGameStore.getState().snapshots.length - 1
    ) {
      useGameStore.getState().nextStep();
    }

    expect(useGameStore.getState().journeyStatus).toBe('animating');
    expect(useGameStore.getState().victoryModalOpen).toBe(false);
    useGameStore.getState().nextStep();
    expect(useGameStore.getState().victoryModalOpen).toBe(false);

    useGameStore.getState().completeJourney();
    useGameStore.getState().completeJourney();
    expect(useGameStore.getState().journeyStatus).toBe('completed');
    expect(useGameStore.getState().victoryModalOpen).toBe(true);

    useGameStore.getState().play();
    expect(useGameStore.getState().journeyStatus).toBe('idle');
    expect(useGameStore.getState().snapshotIndex).toBe(0);
    expect(useGameStore.getState().victoryModalOpen).toBe(false);
  });

  it('keeps Skip to Result immediate and resets journey state on replay', () => {
    useGameStore.getState().runSearch();
    useGameStore.getState().skipToResult();

    expect(useGameStore.getState().journeyStatus).toBe('skipped');
    expect(useGameStore.getState().victoryModalOpen).toBe(true);

    useGameStore.getState().play();
    expect(useGameStore.getState().journeyStatus).toBe('idle');
    expect(useGameStore.getState().victoryModalOpen).toBe(false);
  });

  it('preserves immediate failure handling and clears journey state on scenario reset', () => {
    useGameStore.getState().loadScenario(2);
    useGameStore.getState().runSearch();
    while (
      useGameStore.getState().snapshotIndex <
      useGameStore.getState().snapshots.length - 1
    ) {
      useGameStore.getState().nextStep();
    }

    expect(useGameStore.getState().executionResult?.error).toContain('No path found');
    expect(useGameStore.getState().journeyStatus).toBe('idle');
    expect(useGameStore.getState().victoryModalOpen).toBe(true);

    useGameStore.getState().loadScenario(0);
    expect(useGameStore.getState().journeyStatus).toBe('idle');
    expect(useGameStore.getState().victoryModalOpen).toBe(false);
  });
});
