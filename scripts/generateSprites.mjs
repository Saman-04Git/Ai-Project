import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { build } from 'esbuild';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'characters');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Bundle characterPainter.ts into a browser-executable IIFE
const bundled = await build({
  entryPoints: [path.join(ROOT, 'src', 'characters', 'characterPainter.ts')],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'PainterBundle',
});

const painterCode = bundled.outputFiles[0].text;

const HEROES = ['pikachu', 'wumpus', 'mario', 'steve', 'sonic', 'pacman', 'rider'];
const CLIPS = ['idle', 'walk', 'run', 'jump', 'turn', 'ride', 'celebrate', 'failure'];
const FRAMES = 6;
const CELL = 128;

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
}).catch(() => chromium.launch({ channel: 'msedge', headless: true }));

const page = await browser.newPage();
await page.setContent('<!doctype html><html><body><canvas id="c"></canvas></body></html>');
await page.addScriptTag({ content: painterCode });

for (const heroId of HEROES) {
  const dataUrl = await page.evaluate(
    ({ heroId, CLIPS, FRAMES, CELL }) => {
      const canvas = document.getElementById('c');
      canvas.width = FRAMES * CELL;
      canvas.height = CLIPS.length * CELL;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let row = 0; row < CLIPS.length; row++) {
        for (let col = 0; col < FRAMES; col++) {
          ctx.save();
          ctx.translate(col * CELL, row * CELL);
          window.PainterBundle.drawCharacterFrame(
            ctx,
            heroId,
            CLIPS[row],
            col,
            FRAMES,
            64,
            74
          );
          ctx.restore();
        }
      }
      return canvas.toDataURL('image/png');
    },
    { heroId, CLIPS, FRAMES, CELL }
  );

  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(path.join(OUT_DIR, `${heroId}.png`), Buffer.from(base64, 'base64'));
  console.log(`Generated sprite sheet: public/assets/characters/${heroId}.png`);
}

fs.writeFileSync(
  path.join(OUT_DIR, 'manifest.json'),
  JSON.stringify(
    {
      cellSize: CELL,
      framesPerClip: FRAMES,
      clips: CLIPS,
      heroes: HEROES,
    },
    null,
    2
  )
);

await browser.close();
console.log('All local character sprite sheets generated.');

