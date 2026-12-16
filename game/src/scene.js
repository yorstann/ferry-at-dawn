// Ferry at Dawn — scene generation.
//
// Three harbour sets of rising difficulty, all drawn in canvas code:
//   Set 1 "Dermaga Fajar"          — a dawn dock dominated by a giant ferry
//   Set 2 "Terminal Kontainer Pagi" — a busier morning container terminal
//   Set 3 "Dermaga Malam Sorot"    — a floodlit night dock, magenta accents
//
// A scene is plain data: a palette, a shared decoration layer (clouds,
// waves, stars — identical in both panels) and a list of harbour objects.
// The right panel is a clone of the left with exactly seven object-level
// changes injected by differences.js: a giant ferry gone whole, a crane
// moved far, a total palette flip, a harbour cat relocated, a sign whose
// text changes. Nothing else differs, on any seed.

import { createRandom, range } from './random.js';

export const PANEL_W = 620;
export const PANEL_H = 470;

export const SETS = [
  {
    name: 'Dermaga Fajar',
    subtitle: 'Set 1 of 3 — the dawn ferry',
    time: 120,
    sky: ['#1b2340', '#7a3b5e', '#ff8c42'],
    sea: '#0e2a3a',
    seaLine: '#2e7ea6',
    dock: '#2b2b3a',
    dockLine: '#4a4a63',
    horizon: 292,
    dockTop: 378,
    sun: { x: 452, y: 252, r: 52, color: '#ffb347' },
  },
  {
    name: 'Terminal Kontainer Pagi',
    subtitle: 'Set 2 of 3 — the morning terminal',
    time: 100,
    sky: ['#7fd4c1', '#cdeac0', '#fef3c7'],
    sea: '#14606e',
    seaLine: '#7fd4c1',
    dock: '#5b4a3f',
    dockLine: '#8a7360',
    horizon: 252,
    dockTop: 332,
    sun: { x: 96, y: 84, r: 34, color: '#fff3b0' },
  },
  {
    name: 'Dermaga Malam Sorot',
    subtitle: 'Set 3 of 3 — the floodlit night dock',
    time: 90,
    sky: ['#05050f', '#0a0a1a', '#1c1440'],
    sea: '#081826',
    seaLine: '#ffd166',
    dock: '#141422',
    dockLine: '#3d3d5c',
    horizon: 288,
    dockTop: 372,
    sun: null,
  },
];

function obj(id, type, x, y, w, h, props = {}) {
  return { id, type, x, y, w, h, visible: true, z: 5, ...props };
}

// Decoration is generated once per seed and shared by both panels, so the
// panels can never drift apart outside the seven injected differences.
function buildDecor(setIndex, random) {
  const clouds = [];
  for (let i = 0; i < 5; i += 1) {
    clouds.push({ x: range(random, 20, 560), y: range(random, 18, 110), s: range(random, 0.7, 1.3) });
  }
  const waves = [];
  for (let i = 0; i < 26; i += 1) {
    waves.push({ x: range(random, 8, 600), y: range(random, 0.15, 0.92), len: range(random, 14, 42) });
  }
  const stars = [];
  if (setIndex === 2) {
    for (let i = 0; i < 70; i += 1) stars.push({ x: range(random, 4, 616), y: range(random, 4, 210), r: range(random, 0.8, 2.1) });
  }
  const crates = [];
  for (let i = 0; i < 4; i += 1) crates.push({ x: range(random, 16, 560), s: range(random, 0.8, 1.15) });
  return { clouds, waves, stars, crates };
}

function setOneObjects() {
  return [
    obj('lighthouse', 'lighthouse', 26, 102, 74, 204, { stripe: '#e63946', z: 4 }),
    obj('crane', 'crane', 108, 82, 152, 240, { color: '#f59e0b', z: 3 }),
    obj('ferry', 'ferry', 168, 202, 362, 148, { hull: '#2563eb', body: '#f4f6f8', funnel: '#e63946', name: 'KMP FAJAR', lights: false, wake: false, z: 6 }),
    obj('stack', 'containerStack', 498, 318, 112, 92, { colors: ['#22c55e', '#e84393', '#38bdf8'], z: 5 }),
    obj('orangeContainer', 'container', 26, 394, 172, 66, { color: '#f97316', code: 'FAJAR-07', z: 7 }),
    obj('truck', 'truck', 438, 386, 164, 84, { color: '#38bdf8', z: 7 }),
    obj('cat', 'cat', 58, 330, 98, 66, { scale: 1.4, color: '#ffb703', z: 8 }),
    obj('lifebuoy', 'lifebuoy', 200, 366, 54, 54, { z: 8 }),
    obj('gulls', 'gulls', 150, 24, 440, 86, { count: 5, z: 9 }),
    obj('bollards', 'bollards', 210, 428, 200, 30, { z: 7 }),
  ];
}

function setTwoObjects() {
  return [
    obj('craneA', 'crane', 38, 56, 152, 280, { color: '#e63946', z: 3 }),
    obj('craneB', 'crane', 326, 50, 152, 286, { color: '#2563eb', z: 3 }),
    obj('clockTower', 'clockTower', 518, 62, 78, 272, { hour: 6, z: 4 }),
    obj('smallFerry', 'ferry', 248, 208, 134, 58, { hull: '#0ea5a4', body: '#f4f6f8', funnel: '#f59e0b', name: '', lights: false, wake: true, small: true, flag: true, z: 5 }),
    obj('hangingContainer', 'container', 74, 188, 116, 56, { color: '#eab308', code: 'LIFT-3', hanging: true, z: 6 }),
    obj('fishingBoat', 'fishingBoat', 52, 266, 154, 68, { hull: '#b45309', z: 6 }),
    obj('wallBlue', 'container', 182, 338, 112, 54, { color: '#2563eb', code: 'BIRU-2', z: 6 }),
    obj('wallOrange', 'container', 298, 338, 112, 54, { color: '#f97316', code: 'JERUK-5', z: 6 }),
    obj('greenContainer', 'container', 182, 394, 112, 54, { color: '#22c55e', code: 'HIJAU-9', z: 7 }),
    obj('wallPurple', 'container', 298, 394, 112, 54, { color: '#9333ea', code: 'UNGU-4', z: 7 }),
    obj('truck', 'truck', 54, 390, 144, 78, { color: '#f4f6f8', z: 8 }),
    obj('forklift', 'forklift', 428, 394, 112, 72, { color: '#f59e0b', crate: true, z: 8 }),
    obj('cat', 'cat', 260, 288, 72, 50, { scale: 1.0, color: '#fb7185', z: 9 }),
  ];
}

function setThreeObjects() {
  // A genuinely different composition from Set 1, not the dawn dock
  // darkened: a warehouse with the terminal sign on its roof at the left,
  // fuel tanks and mooring gear in the foreground, two floodlight towers
  // with light cones and water reflections, the ferry moored large in the
  // right foreground, and the lighthouse small in the right background
  // sweeping its beam left across the sky.
  return [
    obj('beam', 'beam', 326, 78, 234, 96, { flip: true, z: 2 }),
    obj('warehouse', 'warehouse', 24, 150, 210, 140, { z: 3 }),
    obj('crane', 'crane', 238, 60, 130, 220, { color: '#ffd166', z: 3 }),
    obj('lighthouse', 'lighthouse', 548, 96, 58, 180, { stripe: '#e63946', z: 4 }),
    obj('floodlights', 'floodlights', 170, 104, 300, 260, { rightTowerLit: true, z: 5 }),
    obj('ferry', 'ferry', 292, 196, 312, 142, { hull: '#7c3aed', body: '#f4f6f8', funnel: '#e84393', name: 'KMP MALAM', lights: true, litWindows: 9, wake: false, moored: true, z: 6 }),
    obj('fuelTanks', 'fuelTanks', 30, 330, 150, 95, { z: 7 }),
    obj('purpleContainer', 'container', 420, 398, 160, 62, { color: '#9333ea', code: 'MALAM-1', z: 7 }),
    obj('cat', 'cat', 62, 268, 94, 64, { scale: 1.3, color: '#f4f6f8', z: 8 }),
    obj('sign', 'sign', 36, 92, 196, 54, { text: 'PELABUHAN', color: '#1e3a8a', z: 9 }),
  ];
}

const BUILDERS = [setOneObjects, setTwoObjects, setThreeObjects];

export function generateScene(setIndex, seed) {
  const random = createRandom((Number(seed) >>> 0) + setIndex * 7919);
  return {
    setIndex,
    set: SETS[setIndex],
    decor: buildDecor(setIndex, random),
    objects: BUILDERS[setIndex](),
  };
}

export function cloneScene(scene) {
  return JSON.parse(JSON.stringify(scene));
}
