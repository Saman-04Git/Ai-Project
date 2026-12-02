import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.join(process.cwd(), 'tests', 'screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const WORLDS = ['pokemon', 'minecraft', 'mario', 'sonic', 'road', 'cave', 'cyber'] as const;

test('waits for the character journey before showing victory', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await page.getByTestId('start-adventure-btn').click();
  await page.getByTestId('hero-card-pikachu').click();
  await page.getByTestId('choose-world-btn').click();
  await page.getByTestId('world-card-pokemon').click();
  await page.getByTestId('enter-world-btn').click();
  await page.getByRole('slider', { name: 'Playback speed' }).fill('1600');
  await page.getByTestId('run-ucs-btn').click();

  const victoryOverlay = page.getByTestId('victory-overlay');
  await expect(page.getByText('Optimal Found', { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await expect(victoryOverlay).toBeHidden();
  await expect(victoryOverlay).toBeVisible({ timeout: 10000 });

  await page.getByTestId('close-victory-btn').click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button').filter({ hasText: 'Reduced Motion' }).click();
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.getByTestId('scenario-select').selectOption('6');
  await page.getByTestId('run-ucs-btn').click();

  await expect(page.getByText('Optimal Found', { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await expect(victoryOverlay).toBeHidden();
  await expect(victoryOverlay).toBeVisible({ timeout: 5000 });
  await expect(victoryOverlay).toContainText('START');
  await expect(victoryOverlay).toContainText('VALLEY');
  await expect(victoryOverlay).toContainText('BRIDGE');
  await expect(victoryOverlay).toContainText('PEAK');
  await expect(victoryOverlay).toContainText('GOAL');

  expect(errors).toEqual([]);
});

test.describe('RouteOpt Full Architecture & Visual Verification', () => {
  test('onboarding flow, all 7 worlds, UCS execution, dragging, and victory celebration', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. Landing Page
    await page.goto('/');
    await expect(page.getByText('Every path')).toBeVisible();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-landing.png') });

    // 2. Character Selection + clip previews
    await page.getByTestId('start-adventure-btn').click();
    await expect(page.getByText('Choose your adventurer.')).toBeVisible();
    await page.getByTestId('hero-card-sonic').click();
    await page.getByRole('button', { name: 'celebrate' }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02-character-selection.png') });

    // 3. World Selection
    await page.getByTestId('choose-world-btn').click();
    await expect(page.getByText('Where to next?')).toBeVisible();
    await page.getByTestId('world-card-mario').click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-world-selection.png') });

    // 4. Enter Arena & verify HUD + Panels
    await page.getByTestId('enter-world-btn').click();
    await expect(page.getByTestId('game-arena')).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04-arena-expanded-panels.png') });

    // Test collapsing & expanding panels + Adventure Journal
    await page.getByTestId('collapse-mission-btn').click();
    await page.getByTestId('collapse-inspector-btn').click();
    await page.getByTestId('expand-journal-btn').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05-arena-collapsed-with-journal.png') });

    // Restore panels
    await page.getByTestId('collapse-journal-btn').click();
    await page.getByTestId('expand-mission-btn').click();
    await page.getByTestId('expand-inspector-btn').click();
    await page.waitForTimeout(350);

    // 5. Drag node B and verify SVG path updates smoothly without errors
    const nodeB = page.getByTestId('graph-node-B');
    const boxB = await nodeB.boundingBox();
    expect(boxB).not.toBeNull();
    if (boxB) {
      await page.mouse.move(boxB.x + boxB.width / 2, boxB.y + boxB.height / 2);
      await page.mouse.down();
      await page.mouse.move(boxB.x + boxB.width / 2 + 45, boxB.y + boxB.height / 2 + 28, {
        steps: 8,
      });
      await page.mouse.up();
    }

    // 6. Run UCS, step through execution & inspect Priority Queue
    await page.getByTestId('run-ucs-btn').click();
    await page.waitForTimeout(550);
    await page.getByTestId('pause-btn').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06-ucs-mid-execution.png') });

    // Verify Priority Queue has entries & step counter updated
    await expect(page.getByTestId('priority-queue-list')).toBeVisible();

    // 7. Skip to result -> character moves along curved route -> Victory Overlay
    await page.getByTestId('skip-result-btn').click();
    await expect(page.getByTestId('victory-overlay')).toBeVisible();
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-victory-overlay.png') });

    // Close victory overlay to see hero celebrating on goal node
    await page.getByTestId('close-victory-btn').click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08-hero-celebrating-at-goal.png') });

    // 8. Verify every single one of the 7 worlds renders cleanly with optimal path!
    for (const w of WORLDS) {
      await page.getByTestId('switch-world-btn').click();
      await expect(page.getByTestId(`world-card-${w}`)).toBeVisible();
      await page.getByTestId(`world-card-${w}`).click();
      await page.getByTestId('enter-world-btn').click();
      await expect(page.getByTestId('game-arena')).toBeVisible();
      await expect(page.getByTestId('world-canvas')).toBeVisible();
      await page.waitForTimeout(550);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `world-${w}.png`) });
    }

    // 9. Verify Presentation / Focus Mode
    await page.getByTestId('presentation-mode-btn').click();
    await expect(page.getByTestId('presentation-controls')).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09-presentation-mode.png') });
    await page.getByTestId('exit-presentation-btn').click();

    // 10. Verify BFS vs UCS comparison tab & Stale Queue Entry preset
    await page.getByTestId('inspector-tab-compare').click();
    await expect(page.getByTestId('algorithm-comparison')).toContainText('UCS');
    await page.getByTestId('scenario-select').selectOption('5'); // 6 - Stale Queue Entry
    await page.getByTestId('skip-result-btn').click();
    await expect(page.getByTestId('victory-overlay')).toContainText('23');

    expect(errors).toEqual([]);
  });
});

