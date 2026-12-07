// render.js — all Canvas painting: night sky, sea, lighthouse, Mara, the gull, hotspots, dialogue.
// One clear job: draw the world. No game logic lives here, only pictures.

import { CANVAS_W, CANVAS_H, HOTSPOTS, GROUND_Y, objectiveText, hotspotVerb } from './world.js';
import { drawInventoryStrip, roundRect } from './inventory.js';

// Where each hotspot's gold dot and its label pill sit (pill may sit clear of the art).
const LABELS = {
  door: { dot: [676, 415], pill: [676, 306] },
  mat: { dot: [676, 513], pill: [836, 518] },
  crate: { dot: [927, 460], pill: [927, 396] },
  gull: { dot: [1052, 242], pill: [1052, 172] },
  lamp: { dot: [678, 104], pill: [868, 104] },
};

function starPositions() {
  const out = [];
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 41) % 1280;
    const y = ((i * 97 + 13) % 300) + 8;
    const r = 0.6 + ((i * 7) % 10) / 10;
    out.push([x, y, r]);
  }
  return out;
}
const STARS = starPositions();

export function drawScene(ctx, world, hover) {
  const t = world.fixedTime !== null && world.fixedTime !== undefined ? world.fixedTime : world.time;
  const won = world.flags.won;
  drawSky(ctx, t, won);
  drawSea(ctx, t, won);
  drawLighthouse(ctx, world, t);
  drawRailingAndGull(ctx, t, world);
  drawCrate(ctx, world);
  drawWalkway(ctx);
  drawDoormat(ctx);
  drawMara(ctx, world, t);
  drawHotspotMarkers(ctx, world, t, hover);
  drawTitleBar(ctx, world);
  drawDialogueBox(ctx, world);
  drawInventoryStrip(ctx, world);
  if (hover && hover.type === 'hotspot') drawTooltip(ctx, hover, hotspotVerb(world, hover.id));
  if (won) drawWinOverlay(ctx, t);
}

function drawSky(ctx, t, won) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  if (won) {
    g.addColorStop(0, '#2c3a6e');
    g.addColorStop(0.55, '#7a5a8a');
    g.addColorStop(1, '#e8965a');
  } else {
    g.addColorStop(0, '#060c1e');
    g.addColorStop(0.6, '#12233f');
    g.addColorStop(1, '#2c3f63');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 420);
  // Stars (fewer once dawn breaks).
  ctx.fillStyle = won ? 'rgba(244, 234, 216, 0.35)' : '#f4ead8';
  for (const [x, y, r] of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + x * 0.05);
    ctx.globalAlpha = won ? tw * 0.4 : tw;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon, top right, with a soft halo.
  const mg = ctx.createRadialGradient(1120, 92, 10, 1120, 92, 90);
  mg.addColorStop(0, 'rgba(250, 240, 200, 0.55)');
  mg.addColorStop(1, 'rgba(250, 240, 200, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(1020, 0, 200, 190);
  ctx.fillStyle = '#f6ecd0';
  ctx.beginPath();
  ctx.arc(1120, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 175, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(1108, 84, 7, 0, Math.PI * 2);
  ctx.arc(1132, 102, 5, 0, Math.PI * 2);
  ctx.arc(1124, 76, 4, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(180, 195, 225, 0.10)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 420 + t * 6) % 1500) - 120;
    const cy = 70 + i * 62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 90, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, t, won) {
  const g = ctx.createLinearGradient(0, 380, 0, 480);
  if (won) {
    g.addColorStop(0, '#c97a4e');
    g.addColorStop(0.4, '#4a6a8a');
    g.addColorStop(1, '#1d3247');
  } else {
    g.addColorStop(0, '#1d3247');
    g.addColorStop(1, '#0e1c30');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, CANVAS_W, 100);
  // Moon road on the water.
  ctx.fillStyle = won ? 'rgba(255, 190, 120, 0.35)' : 'rgba(246, 236, 208, 0.16)';
  for (let i = 0; i < 6; i++) {
    const w = 120 - i * 14;
    ctx.fillRect(1120 - w / 2, 388 + i * 14, w, 5);
  }
  // Wave lines, gently moving.
  ctx.strokeStyle = 'rgba(200, 220, 245, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 398 + row * 20;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + row * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawLighthouse(ctx, world, t) {
  const f = world.flags;
  // Rock mound at the tower's foot.
  ctx.fillStyle = '#232a38';
  ctx.beginPath();
  ctx.moveTo(560, 540);
  ctx.quadraticCurveTo(676, 452, 792, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(600, 540);
  ctx.quadraticCurveTo(676, 470, 752, 540);
  ctx.closePath();
  ctx.fill();
  // Tower: pale stone with muted red bands, slightly tapered.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(626, 150);
  ctx.lineTo(726, 150);
  ctx.lineTo(748, 500);
  ctx.lineTo(604, 500);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#ddd3bd';
  ctx.fillRect(600, 150, 152, 350);
  ctx.fillStyle = '#a34a38';
  ctx.fillRect(600, 210, 152, 46);
  ctx.fillRect(600, 330, 152, 46);
  // Night shading on the tower's right side.
  ctx.fillStyle = 'rgba(10, 18, 38, 0.28)';
  ctx.fillRect(700, 150, 52, 350);
  ctx.restore();
  ctx.strokeStyle = 'rgba(20, 28, 48, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(626, 150);
  ctx.lineTo(726, 150);
  ctx.lineTo(748, 500);
  ctx.lineTo(604, 500);
  ctx.closePath();
  ctx.stroke();
  // Small round window.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(676, 268, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Gallery platform and railing.
  ctx.fillStyle = '#2c3242';
  ctx.fillRect(606, 146, 140, 10);
  ctx.strokeStyle = '#1c2230';
  ctx.lineWidth = 3;
  for (let x = 612; x <= 740; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 146);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(606, 128);
  ctx.lineTo(746, 128);
  ctx.stroke();
  // Lamp room: glass panes, warm when lit, cold blue when dark.
  const lit = f.lampLit;
  const glow = ctx.createRadialGradient(678, 104, 6, 678, 104, 90);
  glow.addColorStop(0, lit ? 'rgba(255, 205, 90, 0.9)' : 'rgba(140, 170, 220, 0.25)');
  glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(590, 20, 176, 170);
  ctx.fillStyle = lit ? '#ffe9a8' : '#8fa8c8';
  ctx.fillRect(644, 66, 68, 62);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 4;
  ctx.strokeRect(644, 66, 68, 62);
  ctx.beginPath();
  ctx.moveTo(678, 66);
  ctx.lineTo(678, 128);
  ctx.moveTo(644, 97);
  ctx.lineTo(712, 97);
  ctx.stroke();
  // Lamp-room roof.
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(636, 66);
  ctx.lineTo(678, 34);
  ctx.lineTo(720, 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(678, 30, 5, 0, Math.PI * 2);
  ctx.fill();
  // The beam, once the lamp is lit: a wide cone sweeping slowly.
  if (lit) {
    const sweep = Math.sin(t * 0.5) * 0.35;
    ctx.save();
    ctx.translate(678, 104);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -620, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-620, -110);
    ctx.lineTo(-620, 60);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The door: arched, dark wood; open it shows warm light from inside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(636, 500);
  ctx.lineTo(636, 392);
  ctx.quadraticCurveTo(676, 356, 716, 392);
  ctx.lineTo(716, 500);
  ctx.closePath();
  if (f.doorOpen) {
    ctx.fillStyle = '#f7b95c';
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(648, 392, 56, 108);
    ctx.fillStyle = 'rgba(247, 185, 92, 0.5)';
    ctx.fillRect(648, 392, 56, 108);
  } else {
    ctx.fillStyle = '#4a3226';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 12, 6, 0.7)';
    ctx.lineWidth = 2;
    for (let x = 652; x <= 700; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x, 500);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Brass lock and handle.
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(700, 448, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(700, 448, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRailingAndGull(ctx, t, world) {
  // Wooden railing post on the right; the gull perches on it.
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(1038, 284, 18, 216);
  ctx.fillStyle = '#5d4832';
  ctx.fillRect(1034, 278, 26, 10);
  ctx.strokeStyle = 'rgba(20, 14, 8, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1038, 284, 18, 216);
  // The gull: white body, grey wing, orange beak — readable by silhouette.
  const bob = Math.sin(t * 1.8) * 2;
  const gx = 1052;
  const gy = 252 + bob;
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.ellipse(gx, gy, 26, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.ellipse(gx - 6, gy - 2, 20, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.arc(gx + 18, gy - 16, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f08c2e';
  ctx.beginPath();
  ctx.moveTo(gx + 28, gy - 18);
  ctx.lineTo(gx + 42, gy - 13);
  ctx.lineTo(gx + 28, gy - 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14181f';
  ctx.beginPath();
  ctx.arc(gx + 21, gy - 19, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Tail feathers.
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx - 24, gy + 4);
  ctx.lineTo(gx - 38, gy + 12);
  ctx.moveTo(gx - 24, gy + 8);
  ctx.lineTo(gx - 36, gy + 18);
  ctx.stroke();
  // Thin legs on the rail.
  ctx.strokeStyle = '#f08c2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 6, gy + 16);
  ctx.lineTo(gx - 6, gy + 26);
  ctx.moveTo(gx + 6, gy + 16);
  ctx.lineTo(gx + 6, gy + 26);
  ctx.stroke();
  if (world.flags.talkedGull) {
    // A tiny speech tick: the gull has something to say.
    ctx.fillStyle = '#f4ead8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('呱！', gx + 34, gy - 34);
  }
}

function drawCrate(ctx, world) {
  // Crate with the oil can on top (the can vanishes once Mara takes it).
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(868, 428, 118, 72);
  ctx.strokeStyle = '#3d2c17';
  ctx.lineWidth = 3;
  ctx.strokeRect(868, 428, 118, 72);
  ctx.beginPath();
  ctx.moveTo(868, 428);
  ctx.lineTo(986, 500);
  ctx.moveTo(986, 428);
  ctx.lineTo(868, 500);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(61, 44, 23, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(868, 452);
  ctx.lineTo(986, 452);
  ctx.moveTo(868, 476);
  ctx.lineTo(986, 476);
  ctx.stroke();
  if (!world.flags.hasOil) {
    ctx.fillStyle = '#7fb069';
    ctx.fillRect(912, 392, 34, 36);
    ctx.strokeStyle = '#4c7a3f';
    ctx.lineWidth = 3;
    ctx.strokeRect(912, 392, 34, 36);
    ctx.beginPath();
    ctx.moveTo(920, 392);
    ctx.quadraticCurveTo(926, 374, 942, 378);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(944, 376, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWalkway(ctx) {
  // Foreground cliff rock, then the wooden boardwalk Mara walks on.
  ctx.fillStyle = '#1a2233';
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(0, 470);
  ctx.lineTo(240, 462);
  ctx.lineTo(1040, 462);
  ctx.lineTo(1280, 474);
  ctx.lineTo(1280, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4832';
  ctx.fillRect(0, 486, 1280, 54);
  ctx.strokeStyle = '#3d2c17';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 486);
    ctx.lineTo(x, 540);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(1280, 512);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 220, 150, 0.12)';
  ctx.fillRect(0, 486, 1280, 4);
}

function drawDoormat(ctx) {
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(626, 502, 100, 22);
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 2;
  ctx.strokeRect(626, 502, 100, 22);
  ctx.strokeStyle = 'rgba(74, 52, 25, 0.7)';
  ctx.beginPath();
  ctx.moveTo(634, 508);
  ctx.lineTo(718, 508);
  ctx.moveTo(634, 518);
  ctx.lineTo(718, 518);
  ctx.stroke();
}

function drawMara(ctx, world, t) {
  const x = world.maraX;
  const bob = world.walking ? Math.sin(t * 12) * 2.5 : Math.sin(t * 1.6) * 1;
  const feet = GROUND_Y;
  const dir = world.maraFacing >= 0 ? 1 : -1;
  // Soft shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feet + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, feet + bob * 0.4);
  // Cloak: a dark teal silhouette with a gold hem — Mara reads by shape.
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(-16, -108);
  ctx.quadraticCurveTo(-30, -60, -32, 0);
  ctx.lineTo(32, 0);
  ctx.quadraticCurveTo(30, -60, 16, -108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-31, -6);
  ctx.lineTo(31, -6);
  ctx.stroke();
  // Orange scarf.
  ctx.fillStyle = '#e07b39';
  ctx.fillRect(-17, -102, 34, 10);
  ctx.fillRect(dir * 8, -102, 12, 26);
  // Hood and face.
  ctx.fillStyle = '#1d3a4d';
  ctx.beginPath();
  ctx.arc(0, -122, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(dir * 4, -120, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14181f';
  ctx.beginPath();
  ctx.arc(dir * 8, -122, 2, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in the leading hand: the warm light that marks her.
  const lx = dir * 34;
  const glow = ctx.createRadialGradient(lx, -58, 2, lx, -58, 46);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 46, -104, 92, 92);
  ctx.fillStyle = '#2a2a22';
  ctx.fillRect(lx - 7, -68, 14, 20);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(lx - 4, -64, 8, 12);
  ctx.strokeStyle = '#2a2a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx - 7, -68, 14, 20);
  // Boots.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(-20, -6, 14, 8);
  ctx.fillRect(8, -6, 14, 8);
  ctx.restore();
}

function drawHotspotMarkers(ctx, world, t, hover) {
  for (const spot of HOTSPOTS) {
    const L = LABELS[spot.id];
    const [dx, dy] = L.dot;
    const [px, py] = L.pill;
    const isHover = hover && hover.type === 'hotspot' && hover.id === spot.id;
    // Pulsing gold dot on the hotspot itself.
    const pulse = 1 + 0.18 * Math.sin(t * 3 + dx * 0.01);
    const rg = ctx.createRadialGradient(dx, dy, 1, dx, dy, 16 * pulse);
    rg.addColorStop(0, 'rgba(255, 209, 102, 0.95)');
    rg.addColorStop(0.4, 'rgba(255, 209, 102, 0.45)');
    rg.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(dx, dy, 16 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5a10';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Hovered hotspot gets a gold outline so the cursor's answer is visible.
    if (isHover) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
      ctx.stroke();
    }
    // Label pill with a thin connector from the dot.
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.font = 'bold 17px Georgia, serif';
    const tw = ctx.measureText(spot.label).width;
    const pw = tw + 26;
    const ph = 30;
    ctx.fillStyle = 'rgba(8, 14, 30, 0.88)';
    ctx.strokeStyle = isHover ? '#ffd166' : 'rgba(232, 182, 76, 0.8)';
    ctx.lineWidth = isHover ? 2.5 : 1.5;
    roundRect(ctx, px - pw / 2, py - ph / 2, pw, ph, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4ead8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, px, py + 1);
    ctx.textAlign = 'left';
  }
}

function drawTitleBar(ctx, world) {
  ctx.fillStyle = 'rgba(6, 10, 24, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, 44);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('守塔人的最后一夜', 20, 23);
  ctx.fillStyle = '#b8c4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('The Keeper’s Last Night · 点按冒险', 268, 24);
  ctx.fillStyle = '#f4ead8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objectiveText(world), 1260, 23);
  ctx.textAlign = 'left';
}

function drawDialogueBox(ctx, world) {
  const d = world.dialogue;
  const x = 40;
  const y = 540;
  const w = 1200;
  const h = 80;
  ctx.fillStyle = 'rgba(8, 14, 30, 0.92)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (d.visible && d.text) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.speaker, x + 22, y + 20);
    ctx.fillStyle = '#f4ead8';
    ctx.font = '21px Georgia, serif';
    ctx.fillText(d.text, x + 22, y + 51);
    ctx.fillStyle = '#b8c4d8';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('点击继续 ▼', x + w - 18, y + 20);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#b8c4d8';
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('点一点场景：门、海鸥、木箱……Mara 会走过去看看。', x + 22, y + 40);
  }
}

function drawTooltip(ctx, hover, verb) {
  const text = verb;
  ctx.font = 'bold 16px Georgia, serif';
  const tw = ctx.measureText(text).width;
  const x = Math.max(8, Math.min(CANVAS_W - tw - 28, hover.x + 16));
  const y = Math.max(50, hover.y - 34);
  ctx.fillStyle = 'rgba(8, 14, 30, 0.92)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, tw + 20, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10, y + 15);
}

function drawWinOverlay(ctx, t) {
  // Dawn breaks over the sea: the sun climbs as the overlay settles in.
  const sunY = 392 - Math.min(40, t * 2);
  const sg = ctx.createRadialGradient(240, sunY, 4, 240, sunY, 150);
  sg.addColorStop(0, 'rgba(255, 200, 110, 0.85)');
  sg.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(60, 200, 360, 260);
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath();
  ctx.arc(240, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  const x = 340;
  const y = 150;
  const w = 600;
  const h = 168;
  ctx.fillStyle = 'rgba(8, 14, 30, 0.88)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('黎明破晓', 640, y + 48);
  ctx.fillStyle = '#f4ead8';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('灯亮了——Mara 守住了最后一夜。', 640, y + 104);
  ctx.fillStyle = '#b8c4d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('点击任意处，重新守一夜', 640, y + 140);
  ctx.textAlign = 'left';
}
