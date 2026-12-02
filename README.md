# Ai-Project

RouteOpt is an interactive algorithm lab and game-inspired pathfinding visualizer built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Motion for React**, **Zustand**, **SVG**, and **HTML5 2D Canvas**.

Every asset—including all 7 multi-clip transparent PNG character sprite sheets, procedural world biomes, icons, and synthesized audio—runs locally with zero CDN or backend dependencies.

## Features

- **Mathematically Faithful UCS & BFS Engine** (`src/algorithms/`):
  - Pure TypeScript implementations of Uniform-Cost Search (`ucs.ts`), Breadth-First Search (`bfs.ts`), Min-Priority Queue (`priorityQueue.ts`), and undirected weighted Graph (`graph.ts`).
  - Step-by-step execution snapshots capturing frontier discovery, cost relaxation, stale queue entry skipping, and negative edge validation.
- **7 Distinct Playable Worlds** (`src/worlds/`, `src/engine/worldEngine.ts`, `src/engine/pathEngine.ts`):
  - **Retro Pokémon** — winding meadow trails, swaying grass, pond ripples, Pokéball checkpoints
  - **Minecraft** — orthogonal voxel-stepped paths, animated water stream, flickering torches, End Beacon
  - **Super Mario** — parabolic platformer jump arcs, spinning coins, warp pipes, Goal Flagpole
  - **Sonic Green Hill** — banked S-curves, cascading waterfall, checkered cliffs, Warp Ring
  - **Road Rash** — sweeping canyon asphalt splines, desert sunset, pit markers, Finish Arch
  - **Wumpus Cave** — sagged cavern stone bridges, glowing amethyst geodes, drifting spores
  - **Cyberpunk City** — 45° maglev circuit traces, neon skyline, diagonal rain, Quantum Core
- **Real 48-Frame Character Sprite Animation System** (`src/characters/`, `src/engine/characterEngine.ts`):
  - 7 heroes (**Pikachu**, **Wumpus**, **Mario**, **Steve**, **Sonic**, **Pac-Man**, **Road Rider**) with local 6-frame × 8-clip transparent PNG sprite sheets in `public/assets/characters/`.
  - Supports **Idle**, **Walk**, **Run**, **Jump**, **Turn**, **Ride**, **Celebrate**, and **Failure** clips.
  - Characters traverse the exact curved or stepped route geometry rather than straight lines between node centers.
- **Redesigned Full-Viewport Interface**:
  - Cinematic onboarding flow (`LandingPage`, `CharacterSelection`, `WorldSelection`) with Motion spring transitions, magnetic buttons, cursor-reactive spotlight, and live sprite/world previews.
  - Full-viewport `GameArena` with collapsible `MissionJournal`, expandable `GraphEditor`, tabbed `SearchInspector` (`Queue`, `Costs`, `BFS vs UCS`), `PlaybackDock`, expandable `AdventureJournal`, `VictoryOverlay`, `SettingsModal`, and `PresentationMode`.
  - Smooth 60fps Pointer Events + `setPointerCapture` + `requestAnimationFrame` node dragging via SVG refs without full React tree re-renders.

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

### Testing

```bash
npm run test       # Run Vitest unit tests (algorithms & path geometry)
npm run test:e2e   # Run Playwright browser & visual verification suite
```

### Regenerating Local Sprite Sheets

```bash
node scripts/generateSprites.mjs
```
