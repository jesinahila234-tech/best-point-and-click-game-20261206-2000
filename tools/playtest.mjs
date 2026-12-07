// tools/playtest.mjs — play the game end to end in headless Chromium: talk, key, door, oil, lamp.
// Written fresh for this entry. Run from the run directory: node tools/playtest.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch('http://localhost:8080/index.html');
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not come up');
}

const server = spawn('node', ['serve.ts'], { cwd: ROOT, stdio: 'inherit' });
try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://localhost:8080/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const game = page.locator('#game');
  const flags = () => page.evaluate(() => window.__game.world.flags);
  const inv = () => page.evaluate(() => window.__game.world.inventory);
  const dlg = () => page.evaluate(() => window.__game.world.dialogue);

  async function clickAt(x, y, label) {
    await game.click({ position: { x, y } });
    await page.waitForTimeout(2600); // Mara walks over and the action runs
    console.log(label, JSON.stringify(await flags()), 'inv=', JSON.stringify(await inv()), 'dlg=', JSON.stringify(await dlg()));
  }

  console.log('start', JSON.stringify(await flags()));
  await clickAt(1052, 242, 'gull:');
  await clickAt(676, 513, 'mat:');
  // Select the key in the inventory, then use it on the door.
  await game.click({ position: { x: 140, y: 678 } });
  await page.waitForTimeout(400);
  console.log('selected key:', await page.evaluate(() => window.__game.world.selected));
  await clickAt(676, 415, 'door with key:');
  await clickAt(927, 460, 'crate:');
  await clickAt(678, 104, 'lamp (fuel):');
  await clickAt(678, 104, 'lamp (light):');
  const won = await page.evaluate(() => window.__game.world.flags.won);
  console.log('WON:', won);
  console.log('console errors:', errors.length ? errors : 'none');
  if (!won) throw new Error('playtest did not reach the win state');
  await browser.close();
} finally {
  server.kill();
}
