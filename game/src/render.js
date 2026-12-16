// Pixel-art painting for both harbour panels. The scene is drawn as
// chunky low-resolution sprites on a 124x94 pixel grid, then scaled up
// sharp (image smoothing off) so every object reads as bold blocks of
// saturated colour at thumbnail size. Sign and container lettering is
// drawn crisp on top so PELABUHAN -> DERMAGA stays readable. Everything
// is code — no image files, no libraries.

import { PANEL_W, PANEL_H } from './scene.js';

const CELL = 5;
const GW = PANEL_W / CELL; // 124
const GH = PANEL_H / CELL; // 94

let offscreen = null;
function pixelCanvas() {
  if (!offscreen) {
    offscreen = document.createElement('canvas');
    offscreen.width = GW;
    offscreen.height = GH;
  }
  return offscreen;
}

// Pixel rect in logical (620x470) coordinates, snapped to the grid.
function R(p, x, y, w, h, color) {
  p.fillStyle = color;
  p.fillRect(Math.round(x / CELL), Math.round(y / CELL), Math.max(1, Math.round(w / CELL)), Math.max(1, Math.round(h / CELL)));
}

function outline(p, x, y, w, h, color = '#14081f') {
  R(p, x - 5, y - 5, w + 10, h + 10, color);
}

const SKIES = [
  ['#2b1055', '#7b2d8b', '#e84393', '#ff7b54', '#ffb703'],
  ['#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd', '#fef9c3'],
  ['#12002f', '#3a0ca3', '#7209b7', '#b5179e', '#f72585'],
];
const SEAS = ['#0aa6a6', '#22d3ee', '#0b3d5c'];
const DOCKS = ['#6b4226', '#78716c', '#2d1b4e'];

function drawBackground(p, scene) {
  const { set, decor } = scene;
  const bands = SKIES[scene.setIndex];
  const bandH = set.horizon / bands.length;
  bands.forEach((c, i) => R(p, 0, i * bandH, PANEL_W, bandH + 5, c));
  // Chunky square sun (dawn/day) or moon (neon night).
  if (scene.setIndex === 2) {
    R(p, 512, 34, 44, 44, '#fef9c3');
    R(p, 524, 46, 10, 10, '#fde68a');
    R(p, 540, 58, 8, 8, '#fde68a');
    for (const s of decor.stars) R(p, s.x, s.y, 5, 5, '#ffffff');
  } else {
    const sx = scene.setIndex === 0 ? 452 : 512;
    const sy = scene.setIndex === 0 ? 118 : 42;
    R(p, sx - 16, sy + 12, 12, 12, '#ffd60a');
    R(p, sx + 52, sy + 12, 12, 12, '#ffd60a');
    R(p, sx + 18, sy - 16, 12, 12, '#ffd60a');
    R(p, sx + 18, sy + 52, 12, 12, '#ffd60a');
    R(p, sx, sy, 48, 48, '#ffd60a');
    R(p, sx + 8, sy + 8, 32, 32, '#ffe66d');
  }
  // Pixel clouds (shared decor, identical in both panels).
  for (const cloud of decor.clouds) {
    const c = scene.setIndex === 2 ? '#4c1d95' : '#ffffff';
    R(p, cloud.x, cloud.y, 74 * cloud.s, 14, c);
    R(p, cloud.x + 14 * cloud.s, cloud.y - 10, 42 * cloud.s, 12, c);
  }
  // Sea bands + pixel wave dashes.
  R(p, 0, set.horizon, PANEL_W, set.dockTop - set.horizon, SEAS[scene.setIndex]);
  R(p, 0, set.horizon + 26, PANEL_W, 6, scene.setIndex === 2 ? '#155e75' : '#67e8f9');
  for (const wave of decor.waves) {
    const y = set.horizon + wave.y * (set.dockTop - set.horizon);
    R(p, wave.x, y, wave.len, 4, scene.setIndex === 2 ? '#22d3ee' : '#ecfeff');
  }
  // Neon reflections on the night water.
  if (scene.setIndex === 2) {
    for (const rx of [196, 426]) {
      for (let i = 0; i < 6; i += 1) {
        R(p, rx + (i % 2 ? 6 : -4), set.horizon + 8 + i * 12, 26 - i * 2, 4, i % 2 ? '#22d3ee' : '#f72585');
      }
    }
  }
  // Dock planks.
  R(p, 0, set.dockTop, PANEL_W, PANEL_H - set.dockTop, DOCKS[scene.setIndex]);
  R(p, 0, set.dockTop, PANEL_W, 6, '#14081f');
  for (let x = 8; x < PANEL_W; x += 36) R(p, x, set.dockTop + 14, 5, PANEL_H - set.dockTop - 20, 'rgba(0,0,0,0.35)');
}

function drawFerry(p, o, texts) {
  const { x, y, w, h } = o;
  if (o.wake) {
    R(p, x - 26, y + h - 12, 30, 5, '#ecfeff');
    R(p, x - 42, y + h - 2, 44, 5, '#ecfeff');
    R(p, x + w + 4, y + h - 8, 26, 5, '#ecfeff');
  }
  if (o.moored) {
    R(p, x + 4, y + h - 6, 5, 26, '#fef9c3');
    R(p, x + w - 10, y + h - 6, 5, 26, '#fef9c3');
    R(p, x - 4, y + h + 18, 16, 14, '#ffd60a');
    R(p, x + w - 12, y + h + 18, 16, 14, '#ffd60a');
  }
  // Hull with stepped pixel bow.
  outline(p, x, y + h * 0.52, w, h * 0.42);
  R(p, x, y + h * 0.52, w * 0.9, h * 0.42, o.hull);
  R(p, x + w * 0.9, y + h * 0.6, w * 0.1, h * 0.26, o.hull);
  R(p, x + w * 0.94, y + h * 0.68, w * 0.06, h * 0.14, o.hull);
  R(p, x, y + h * 0.86, w * 0.92, h * 0.08, '#14081f');
  // Body + bridge.
  outline(p, x + w * 0.06, y + h * 0.2, w * 0.8, h * 0.34);
  R(p, x + w * 0.06, y + h * 0.2, w * 0.8, h * 0.34, o.body);
  R(p, x + w * 0.6, y + h * 0.04, w * 0.24, h * 0.18, o.body);
  for (let i = 0; i < 4; i += 1) R(p, x + w * 0.63 + i * w * 0.055, y + h * 0.09, w * 0.04, h * 0.08, o.lights ? '#ffe66d' : '#155e75');
  // Funnel + mast flag (oversized, part of the ferry signature).
  R(p, x + w * 0.28, y - h * 0.12, w * 0.14, h * 0.34, o.funnel);
  R(p, x + w * 0.28, y - h * 0.12, w * 0.14, h * 0.09, '#14081f');
  R(p, x + w * 0.28, y + h * 0.08, w * 0.14, h * 0.05, '#14081f');
  R(p, x + w * 0.16, y - h * 0.2, 5, h * 0.42, '#14081f');
  R(p, x + w * 0.16 + 5, y - h * 0.2, w * 0.12, h * 0.12, '#e63946');
  R(p, x + w * 0.16 + 5, y - h * 0.2, w * 0.12, h * 0.04, '#ffd60a');
  // White hull stripe + bow wave pixels.
  R(p, x, y + h * 0.6, w * 0.9, h * 0.05, '#ffffff');
  R(p, x + w * 0.92, y + h * 0.88, w * 0.08, 5, '#ecfeff');
  R(p, x + w * 0.96, y + h * 0.94, w * 0.06, 5, '#ecfeff');
  // Square cabin windows.
  for (let i = 0; i < 9; i += 1) {
    R(p, x + w * 0.12 + i * w * 0.09, y + h * 0.32, w * 0.055, h * 0.13, o.lights ? '#ffe66d' : '#155e75');
  }
  if (o.name) texts.push({ text: o.name, x: x + w * 0.46, y: y + h * 0.76, size: Math.max(15, h * 0.16), color: '#ffffff' });
}

function drawLighthouse(p, o) {
  const { x, y, w, h } = o;
  for (let i = 0; i < 5; i += 1) {
    const inset = i * 3;
    R(p, x + inset, y + h * 0.16 + i * h * 0.17, w - inset * 2, h * 0.17, i % 2 === 0 ? o.stripe : '#ffffff');
  }
  R(p, x + w * 0.18, y + h * 0.02, w * 0.64, h * 0.14, '#14081f');
  R(p, x + w * 0.3, y + h * 0.05, w * 0.4, h * 0.09, '#ffe66d');
  R(p, x + w * 0.24, y - h * 0.05, w * 0.52, h * 0.07, o.stripe);
  R(p, x + w * 0.42, y + h * 0.82, w * 0.18, h * 0.18, '#14081f');
}

function drawBeam(p, o) {
  p.save();
  p.globalAlpha = 0.68;
  const steps = 8;
  for (let i = 0; i < steps; i += 1) {
    const t = i / steps;
    const bx = o.flip ? o.x + o.w - t * o.w : o.x + t * o.w;
    const bw = o.w / steps + 6;
    const bh = 16 + t * (o.h - 16);
    const by = o.y + 14 - t * 8;
    R(p, o.flip ? bx - bw : bx, by, bw, bh, '#ffd60a');
  }
  p.restore();
}

function drawCrane(p, o) {
  const { x, y, w, h } = o;
  R(p, x + w * 0.08, y + h * 0.18, 10, h * 0.82, o.color);
  R(p, x + w * 0.82, y + h * 0.18, 10, h * 0.82, o.color);
  R(p, x, y + h * 0.1, w, 12, o.color);
  R(p, x + w * 0.08, y + h * 0.42, w * 0.82, 8, o.color);
  R(p, x + w * 0.08, y + h * 0.7, w * 0.82, 8, o.color);
  R(p, x + w * 0.4, y, w * 0.2, h * 0.12, o.color);
  R(p, x + w * 0.47, y + h * 0.2, 5, h * 0.3, '#14081f');
  R(p, x + w * 0.42, y + h * 0.5, w * 0.16, 10, '#14081f');
}

function drawContainer(p, o, texts) {
  const { x, y, w, h } = o;
  outline(p, x, y, w, h);
  R(p, x, y, w, h, o.color);
  for (let i = 1; i < 7; i += 1) R(p, x + i * w / 7, y + 5, 4, h - 10, 'rgba(0,0,0,0.28)');
  if (o.code) texts.push({ text: o.code, x: x + w / 2, y: y + h / 2 + 7, size: 19, color: '#ffffff' });
}

function drawContainerStack(p, o) {
  const segH = o.h / 3;
  o.colors.forEach((c, i) => {
    outline(p, o.x, o.y + i * segH, o.w, segH);
    R(p, o.x, o.y + i * segH, o.w, segH, c);
  });
}

function drawTruck(p, o) {
  const { x, y, w, h } = o;
  outline(p, x, y + h * 0.08, w * 0.62, h * 0.62);
  R(p, x, y + h * 0.08, w * 0.62, h * 0.62, '#f8fafc');
  R(p, x + w * 0.62, y + h * 0.3, w * 0.3, h * 0.4, o.color);
  R(p, x + w * 0.68, y + h * 0.36, w * 0.16, h * 0.16, '#bae6fd');
  R(p, x + w * 0.12, y + h * 0.72, w * 0.14, h * 0.2, '#14081f');
  R(p, x + w * 0.72, y + h * 0.72, w * 0.14, h * 0.2, '#14081f');
}

function drawForklift(p, o) {
  const { x, y, w, h } = o;
  R(p, x + w * 0.08, y + h * 0.34, w * 0.56, h * 0.4, o.color);
  R(p, x + w * 0.16, y + h * 0.08, 8, h * 0.3, '#14081f');
  R(p, x + w * 0.5, y + h * 0.08, 8, h * 0.3, '#14081f');
  R(p, x + w * 0.14, y + h * 0.04, w * 0.44, 8, '#14081f');
  R(p, x + w * 0.72, y + h * 0.04, 8, h * 0.74, '#14081f');
  R(p, x + w * 0.72, y + h * 0.74, w * 0.26, 6, '#14081f');
  R(p, x + w * 0.76, y + h * 0.44, w * 0.22, h * 0.3, '#b45309');
  R(p, x + w * 0.12, y + h * 0.76, w * 0.16, h * 0.18, '#14081f');
  R(p, x + w * 0.5, y + h * 0.76, w * 0.16, h * 0.18, '#14081f');
}

function drawCat(p, o) {
  const { x, y, w, h } = o;
  const cx = x + w / 2;
  // Tail.
  R(p, x + w * 0.84, y + h * 0.3, 10, h * 0.5, o.color);
  R(p, x + w * 0.84, y + h * 0.2, 10, 10, o.color);
  // Body + head (chunky blocks, same proportions at every size).
  outline(p, x + w * 0.12, y + h * 0.42, w * 0.76, h * 0.56);
  R(p, x + w * 0.12, y + h * 0.42, w * 0.76, h * 0.56, o.color);
  R(p, cx - w * 0.34, y + h * 0.04, w * 0.68, h * 0.52, '#14081f');
  R(p, cx - w * 0.3, y + h * 0.08, w * 0.6, h * 0.44, o.color);
  // Cream chest patch.
  R(p, cx - w * 0.14, y + h * 0.58, w * 0.28, h * 0.3, '#fff7ed');
  // Ears (stepped).
  R(p, cx - w * 0.3, y - h * 0.08, w * 0.16, h * 0.2, o.color);
  R(p, cx + w * 0.14, y - h * 0.08, w * 0.16, h * 0.2, o.color);
  R(p, cx - w * 0.26, y - h * 0.02, w * 0.08, h * 0.1, '#f9a8d4');
  R(p, cx + w * 0.18, y - h * 0.02, w * 0.08, h * 0.1, '#f9a8d4');
  // Eyes + nose.
  R(p, cx - w * 0.18, y + h * 0.26, 7, 9, '#14081f');
  R(p, cx + w * 0.11, y + h * 0.26, 7, 9, '#14081f');
  R(p, cx - 4, y + h * 0.4, 8, 6, '#e63946');
  // Stripes.
  R(p, x + w * 0.3, y + h * 0.56, w * 0.12, 6, 'rgba(0,0,0,0.3)');
  R(p, x + w * 0.58, y + h * 0.56, w * 0.12, 6, 'rgba(0,0,0,0.3)');
}

function drawGulls(p, o) {
  const spots = [
    { x: 176, y: 62 }, { x: 262, y: 42 }, { x: 356, y: 66 }, { x: 448, y: 44 }, { x: 538, y: 74 },
  ];
  spots.slice(0, o.count).forEach((g) => {
    R(p, g.x - 28, g.y + 1, 22, 7, '#14081f');
    R(p, g.x + 6, g.y + 1, 22, 7, '#14081f');
    R(p, g.x - 28, g.y - 3, 22, 7, '#ffffff');
    R(p, g.x + 6, g.y - 3, 22, 7, '#ffffff');
    R(p, g.x - 5, g.y + 2, 10, 8, '#ffffff');
  });
}

function drawFishingBoat(p, o) {
  const { x, y, w, h } = o;
  R(p, x, y + h * 0.55, w * 0.86, h * 0.34, '#e63946');
  R(p, x + w * 0.86, y + h * 0.62, w * 0.14, h * 0.2, '#e63946');
  R(p, x + w * 0.34, y + h * 0.3, w * 0.3, h * 0.26, '#f8fafc');
  R(p, x + w * 0.46, y - h * 0.34, 5, h * 0.66, '#14081f');
  // Stepped sail.
  R(p, x + w * 0.5, y - h * 0.3, w * 0.1, h * 0.56, '#fef9c3');
  R(p, x + w * 0.6, y - h * 0.18, w * 0.1, h * 0.44, '#fef9c3');
  R(p, x + w * 0.7, y - h * 0.06, w * 0.08, h * 0.32, '#fef9c3');
}

function drawClockTower(p, o) {
  const { x, y, w, h } = o;
  outline(p, x + w * 0.18, y + h * 0.3, w * 0.64, h * 0.7);
  R(p, x + w * 0.18, y + h * 0.3, w * 0.64, h * 0.7, '#f8fafc');
  R(p, x + w * 0.1, y + h * 0.2, w * 0.8, h * 0.12, o.roofColor || '#e63946');
  R(p, x + w * 0.3, y + h * 0.06, w * 0.4, h * 0.16, o.roofColor || '#e63946');
  // Pixel clock face (big, so six-vs-twelve reads at thumbnail size).
  const fx = x + w * 0.16;
  const fy = y + h * 0.34;
  const fs = w * 0.68;
  R(p, fx - 5, fy - 5, fs + 10, fs + 10, '#14081f');
  R(p, fx, fy, fs, fs, '#ffffff');
  const cx = fx + fs / 2;
  const cy = fy + fs / 2;
  R(p, cx - 4, fy + 4, 8, fs * 0.38, '#14081f'); // minute hand up
  if (o.hour === 12) R(p, cx - 5, fy + 5, 10, fs * 0.36, '#e63946');
  else R(p, cx - 5, cy, 10, fs * 0.38, '#e63946'); // hour hand down (6)
  R(p, cx - 5, cy - 5, 10, 10, '#14081f');
  R(p, x + w * 0.42, y + h * 0.82, w * 0.18, h * 0.18, '#14081f');
}

function drawSign(p, o, texts) {
  const { x, y, w, h } = o;
  R(p, x + w * 0.14, y + h, 10, 26, '#14081f');
  R(p, x + w * 0.8, y + h, 10, 26, '#14081f');
  // Decorative frame is white — never gold, so it can never be mistaken
  // for a gold find marker (gold = found, cyan dashed = hint, white =
  // decoration).
  outline(p, x, y, w, h, '#f8fafc');
  R(p, x, y, w, h, o.color);
  texts.push({ text: o.text, x: x + w / 2, y: y + h / 2 + 11, size: 30, color: '#ffffff' });
}

function drawLamps(p, o) {
  const step = o.w / 5;
  for (let i = 0; i < o.count; i += 1) {
    const lx = o.x + 10 + i * step;
    R(p, lx, o.y + 16, 6, o.h - 16, '#14081f');
    R(p, lx - 7, o.y, 20, 18, '#ffd60a');
    R(p, lx - 12, o.y - 6, 30, 8, 'rgba(255,214,10,0.4)');
  }
}

function drawBollards(p, o) {
  for (let i = 0; i < 4; i += 1) {
    const bx = o.x + 12 + i * (o.w - 30) / 3;
    R(p, bx, o.y + 8, 14, o.h - 8, '#14081f');
    R(p, bx - 3, o.y, 20, 10, '#ffd60a');
  }
}

function drawWarehouse(p, o) {
  const { x, y, w, h } = o;
  R(p, x, y + 22, w, h - 22, '#312e81');
  R(p, x - 6, y + 14, w + 12, 12, '#14081f');
  R(p, x + w * 0.3, y - 2, w * 0.4, 16, '#14081f');
  for (let row = 0; row < 2; row += 1) {
    for (let i = 0; i < 5; i += 1) {
      R(p, x + 16 + i * (w - 40) / 5, y + 44 + row * 34, 22, 18, (i + row) % 2 === 0 ? '#ffe66d' : '#1e1b4b');
    }
  }
  R(p, x + w * 0.4, y + h - 42, w * 0.2, 42, '#14081f');
}

function drawFuelTanks(p, o) {
  const { x, y, w, h } = o;
  for (let i = 0; i < 2; i += 1) {
    const tx = x + i * (w / 2 + 4);
    const tw = w / 2 - 4;
    outline(p, tx, y + 12, tw, h - 12);
    R(p, tx, y + 12, tw, h - 12, i === 0 ? '#cbd5e1' : '#94a3b8');
    R(p, tx + 6, y + 4, tw - 12, 10, i === 0 ? '#cbd5e1' : '#94a3b8');
    R(p, tx + 3, y + h * 0.45, tw - 6, 8, '#f72585');
    R(p, tx + tw / 2 - 4, y - 4, 8, 12, '#14081f');
  }
}

function drawFloodlights(p, o) {
  const towers = [
    { x: o.x + 30, lit: true },
    { x: o.x + 260, lit: o.rightTowerLit !== false },
  ];
  for (const t of towers) {
    const topY = o.y + 12;
    const baseY = o.y + o.h;
    if (t.lit) {
      p.save();
      p.globalAlpha = 0.32;
      for (let i = 0; i < 6; i += 1) {
        const wdt = 30 + i * 16;
        R(p, t.x - wdt / 2, topY + 18 + i * ((baseY - topY) / 6), wdt, (baseY - topY) / 6 + 4, '#ffd60a');
      }
      p.restore();
    }
    R(p, t.x - 3, topY + 18, 7, baseY - topY - 18, '#94a3b8');
    R(p, t.x - 24, topY, 48, 20, '#14081f');
    for (let i = 0; i < 4; i += 1) R(p, t.x - 17 + i * 11, topY + 5, 8, 9, t.lit ? '#ffd60a' : '#334155');
  }
}

const PAINTERS = {
  ferry: drawFerry,
  lighthouse: drawLighthouse,
  beam: drawBeam,
  crane: drawCrane,
  container: drawContainer,
  containerStack: drawContainerStack,
  truck: drawTruck,
  forklift: drawForklift,
  cat: drawCat,
  gulls: drawGulls,
  fishingBoat: drawFishingBoat,
  clockTower: drawClockTower,
  sign: drawSign,
  lamps: drawLamps,
  bollards: drawBollards,
  warehouse: drawWarehouse,
  fuelTanks: drawFuelTanks,
  floodlights: drawFloodlights,
};

function drawScene(p, scene, texts) {
  drawBackground(p, scene);
  const objects = [...scene.objects].filter((o) => o.visible !== false).sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  for (const o of objects) {
    const paint = PAINTERS[o.type];
    if (paint) paint(p, o, texts);
  }
}

function ringBox(ctx, b, stroke, width, dashed, pulse = 0) {
  // Theatrical marker hugging the target: thick stroke with a controlled
  // glow; exactly one per found difference per panel, so markers always
  // equal the Found counter. Gold = found, cyan dashed = hint.
  const pad = 6 + pulse;
  ctx.save();
  if (dashed) ctx.setLineDash([11, 7]);
  ctx.beginPath();
  ctx.roundRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, 12);
  ctx.strokeStyle = 'rgba(20,8,31,0.65)';
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.shadowColor = stroke;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.stroke();
  ctx.restore();
}

export function drawPanel(ctx, scene, game, side, nowMs = 0) {
  const off = pixelCanvas();
  const p = off.getContext('2d');
  const texts = [];
  drawScene(p, scene, texts);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  ctx.drawImage(off, 0, 0, PANEL_W, PANEL_H);
  // Crisp lettering over the pixel art.
  ctx.save();
  ctx.textAlign = 'center';
  for (const t of texts) {
    ctx.font = `900 ${t.size}px system-ui, sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,8,31,0.75)';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();

  const level = game.level;
  for (const d of level.differences) {
    if (!d.found) continue;
    const boxes = side === 'left' ? d.leftBoxes : d.rightBoxes;
    const fresh = game.feedback && game.feedback.type === 'found' && game.feedback.diff.id === d.id;
    const pulse = fresh ? Math.max(0, 4 - (nowMs - game.feedbackAt) / 110) : 0;
    for (const b of boxes) ringBox(ctx, b, '#ffd60a', 4.4, false, pulse);
  }
  if (level.hint && !level.hint.found) {
    const boxes = side === 'left' ? level.hint.leftBoxes : level.hint.rightBoxes;
    const pulse = 1.2 + Math.sin(nowMs / 220) * 1.1;
    for (const b of boxes) ringBox(ctx, b, '#22d3ee', 5.2, true, pulse);
  }
  if (game.feedback && game.feedback.type === 'wrong' && game.feedback.side === side) {
    const { x, y } = game.feedback;
    ctx.save();
    ctx.strokeStyle = '#ff3355';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13);
    ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13);
    ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
    ctx.restore();
  }
}
