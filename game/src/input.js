// input.js — mouse and keyboard input: hover cursor, click hotspots, inventory, dialogue.
// One clear job: turn pointer and key events into game actions.

import { HOTSPOTS, clickHotspot } from './world.js';
import { slotAt, clickInventory, STRIP } from './inventory.js';
import { hideDialogue } from './dialogue.js';

/** Which hotspot (if any) sits at canvas point (x, y). Topmost last in the list wins. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function pointInDialogue(x, y) {
  return x >= 40 && x <= 1240 && y >= 540 && y <= 620;
}

/**
 * Describe what the pointer is over, for the cursor and the tooltip:
 * { type: 'hotspot', id, x, y } | { type: 'inventory', index, x, y } |
 * { type: 'dialogue', x, y } | null.
 */
export function hoverAt(world, x, y) {
  const spot = hotspotAt(x, y);
  if (spot) return { type: 'hotspot', id: spot.id, x, y };
  if (y >= STRIP.y && y <= STRIP.y + STRIP.h) {
    const slot = slotAt(world, x, y);
    if (slot >= 0) return { type: 'inventory', index: slot, x, y };
  }
  if (pointInDialogue(x, y)) return { type: 'dialogue', x, y };
  return null;
}

/** Handle a click at canvas point (x, y). Returns nothing; the world changes. */
export function handleClick(world, dialogue, x, y, onRestart) {
  if (world.flags.won) {
    onRestart();
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    clickHotspot(world, spot.id, dialogue);
    return;
  }
  if (y >= STRIP.y && y <= STRIP.y + STRIP.h) {
    const slot = slotAt(world, x, y);
    if (slot >= 0) clickInventory(world, slot, dialogue);
    return;
  }
  if (pointInDialogue(x, y)) {
    hideDialogue(world);
    return;
  }
  // Clicking empty ground: Mara walks there. She answers at once, no waiting.
  world.maraTargetX = Math.max(60, Math.min(1220, x));
  world.pendingAction = null;
  world.walking = true;
  dialogue.show(world, 'Mara', '（Mara 走过去……）');
}

/** Keyboard: 1/2 select inventory, Esc puts an item away, Space/Enter advances dialogue. */
export function handleKey(world, dialogue, key, onRestart) {
  if (world.flags.won && (key === ' ' || key === 'Enter' || key === 'r' || key === 'R')) {
    onRestart();
    return;
  }
  if (key === 'Escape') {
    world.selected = null;
    return;
  }
  if (key === ' ' || key === 'Enter') {
    hideDialogue(world);
    return;
  }
  if (key === '1' || key === '2') {
    const index = Number(key) - 1;
    if (world.inventory[index]) clickInventory(world, index, dialogue);
  }
}
