// tools/shots.mjs — take the 4 screenshots: serve game/, open each ?shot= state, save JPEG.
// Written fresh for this entry. Run from the run directory: node tools/shots.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const shots = JSON.parse(readFileSync(join(ROOT, 'shots.json'), 'utf8'));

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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const shot of shots) {
    await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(900);
    const out = join(ROOT, 'screenshots', shot.name);
    await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
    const st = statSync(out);
    console.log(`${shot.name}: ${st.size} bytes`);
  }
  console.log('console errors:', errors.length ? errors : 'none');
  await browser.close();
} finally {
  server.kill();
}
