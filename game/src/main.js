// main.js — bootstrap and game loop: wire world, input, dialogue and rendering together.
// One clear job: start the game and keep it ticking.

import { createWorld, updateWorld, restartWorld, CANVAS_W, CANVAS_H } from './world.js';
import { drawScene } from './render.js';
import { hoverAt, handleClick, handleKey } from './input.js';
import { dialogueApi } from './dialogue.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld();
const dialogue = dialogueApi();
let hover = null;

// Exposed for headless play-testing: window.__game.world, .clickHotspotAt(), .shot.
window.__game = { world, dialogue, canvas };

function restart() {
  restartWorld(world);
}

function frame(nowMs, lastMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  if (world.fixedTime === null || world.fixedTime === undefined) {
    updateWorld(world, dt, dialogue);
  }
  drawScene(ctx, world, hover);
  requestAnimationFrame((next) => frame(next, nowMs));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  hover = hoverAt(world, p.x, p.y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  hover = null;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(world, dialogue, p.x, p.y, restart);
});

window.addEventListener('keydown', (event) => {
  handleKey(world, dialogue, event.key, restart);
});

// Opening line, then a deterministic shot state when ?shot= is given.
dialogue.show(world, 'Mara', '最后一夜了。黎明前，我要点亮这盏灯。');
applyShot(world, dialogue);

requestAnimationFrame((now) => frame(now, now));
