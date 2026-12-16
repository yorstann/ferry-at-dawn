// Canvas painting for both harbour panels. Everything is drawn in code —
// no image files, no libraries. Objects are big, saturated and silhouetted
// against extreme-contrast skies so the giant ferry, lighthouse, cranes
// and harbour cat read clearly even at 25% thumbnail size.

import { PANEL_W, PANEL_H } from './scene.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function drawBackground(ctx, scene) {
  const { set, decor } = scene;
  const sky = ctx.createLinearGradient(0, 0, 0, set.horizon);
  sky.addColorStop(0, set.sky[0]);
  sky.addColorStop(0.62, set.sky[1]);
  sky.addColorStop(1, set.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, set.horizon);

  for (const star of decor.stars) circle(ctx, star.x, star.y, star.r, 'rgba(255,255,255,0.85)');

  if (set.sun) {
    const glow = ctx.createRadialGradient(set.sun.x, set.sun.y, 4, set.sun.x, set.sun.y, set.sun.r * 2.4);
    glow.addColorStop(0, set.sun.color);
    glow.addColorStop(1, 'rgba(255,140,66,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(set.sun.x - set.sun.r * 2.4, set.sun.y - set.sun.r * 2.4, set.sun.r * 4.8, set.sun.r * 4.8);
    circle(ctx, set.sun.x, set.sun.y, set.sun.r, set.sun.color);
  }

  ctx.fillStyle = scene.setIndex === 2 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.55)';
  for (const cloud of decor.clouds) {
    ctx.beginPath();
    ctx.ellipse(cloud.x, cloud.y, 34 * cloud.s, 11 * cloud.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x + 22 * cloud.s, cloud.y + 3, 24 * cloud.s, 9 * cloud.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sea.
  ctx.fillStyle = set.sea;
  ctx.fillRect(0, set.horizon, PANEL_W, set.dockTop - set.horizon);
  ctx.strokeStyle = set.seaLine;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75;
  for (const wave of decor.waves) {
    const y = set.horizon + wave.y * (set.dockTop - set.horizon);
    ctx.beginPath();
    ctx.moveTo(wave.x, y);
    ctx.lineTo(wave.x + wave.len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Night set: floodlight reflections shimmering on the water, layered
  // under the towers at fixed positions (identical in both panels).
  if (scene.setIndex === 2) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    for (const rx of [196, 426]) {
      for (let i = 0; i < 7; i += 1) {
        const y = set.horizon + 8 + i * 11;
        const wobble = (i % 2 === 0 ? -4 : 4);
        ctx.globalAlpha = 0.55 - i * 0.055;
        ctx.beginPath();
        ctx.moveTo(rx + wobble, y);
        ctx.lineTo(rx + 22 - i + wobble, y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Dock.
  ctx.fillStyle = set.dock;
  ctx.fillRect(0, set.dockTop, PANEL_W, PANEL_H - set.dockTop);
  ctx.fillStyle = set.dockLine;
  ctx.fillRect(0, set.dockTop, PANEL_W, 5);
  ctx.globalAlpha = 0.5;
  for (let x = 18; x < PANEL_W; x += 46) ctx.fillRect(x, set.dockTop + 14, 3, PANEL_H - set.dockTop - 20);
  ctx.globalAlpha = 1;
}

function drawFerry(ctx, o) {
  const { x, y, w, h } = o;
  if (o.wake) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 8 - i * 16, y + h - 12 - i * 8);
      ctx.lineTo(x + 40 - i * 10, y + h - 12 - i * 8);
      ctx.stroke();
    }
  }
  // Hull.
  ctx.fillStyle = o.hull;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h * 0.52);
  ctx.lineTo(x + w - 6, y + h * 0.52);
  ctx.lineTo(x + w - w * 0.1, y + h);
  ctx.lineTo(x + w * 0.1, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(x + 6, y + h * 0.52, w - 12, 5);
  // Decks.
  ctx.fillStyle = o.body;
  rr(ctx, x + w * 0.08, y + h * 0.24, w * 0.84, h * 0.3, 6);
  ctx.fill();
  rr(ctx, x + w * 0.2, y + h * 0.02, w * 0.52, h * 0.24, 6);
  ctx.fill();
  // Bridge windows.
  ctx.fillStyle = o.lights ? '#ffd166' : '#17365d';
  const winY = y + h * 0.08;
  for (let i = 0; i < 6; i += 1) ctx.fillRect(x + w * 0.24 + i * w * 0.075, winY, w * 0.05, h * 0.11);
  // Cabin windows (lit at night; litWindows of them glow, the rest dark).
  const litCount = o.litWindows ?? 9;
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = o.lights ? (i < litCount ? '#ffe29a' : '#1e293b') : '#2e7ea6';
    rr(ctx, x + w * 0.12 + i * w * 0.09, y + h * 0.32, w * 0.055, h * 0.13, 3);
    ctx.fill();
  }
  // Funnel + mast.
  ctx.fillStyle = o.funnel;
  rr(ctx, x + w * 0.62, y - h * 0.1, w * 0.11, h * 0.2, 4);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + w * 0.62, y - h * 0.1, w * 0.11, 6);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.16, y + h * 0.24);
  ctx.lineTo(x + w * 0.16, y - h * 0.14);
  ctx.stroke();
  if (o.flag !== false) {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.16, y - h * 0.14);
    ctx.lineTo(x + w * 0.26, y - h * 0.08);
    ctx.lineTo(x + w * 0.16, y - h * 0.02);
    ctx.closePath();
    ctx.fill();
  }
  // Mooring ropes to the dock bollards while the ferry is tied up.
  if (o.moored) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.9);
    ctx.lineTo(x + w * 0.02, y + h + 26);
    ctx.moveTo(x + w * 0.92, y + h * 0.9);
    ctx.lineTo(x + w * 0.98, y + h + 26);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    rr(ctx, x + w * 0.02 - 7, y + h + 24, 14, 16, 3);
    ctx.fill();
    rr(ctx, x + w * 0.98 - 7, y + h + 24, 14, 16, 3);
    ctx.fill();
  }
  if (o.name) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(13, h * 0.13)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(o.name, x + w / 2, y + h * 0.82);
  }
  if (o.lights) {
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.34, w * 0.3, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawLighthouse(ctx, o) {
  const { x, y, w, h } = o;
  // Rocks.
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 4, w * 0.85, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tapered tower with bold stripes.
  const topW = w * 0.62;
  const stripes = 5;
  for (let i = 0; i < stripes; i += 1) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const w0 = w - (w - topW) * t0;
    const w1 = w - (w - topW) * t1;
    ctx.fillStyle = i % 2 === 0 ? o.stripe : '#f4f6f8';
    ctx.beginPath();
    ctx.moveTo(x + (w - w0) / 2, y + h * (1 - t0));
    ctx.lineTo(x + (w + w0) / 2, y + h * (1 - t0));
    ctx.lineTo(x + (w + w1) / 2, y + h * (1 - t1));
    ctx.lineTo(x + (w - w1) / 2, y + h * (1 - t1));
    ctx.closePath();
    ctx.fill();
  }
  // Lamp room.
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + w * 0.14, y - 16, w * 0.72, 18);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + w * 0.28, y - 12, w * 0.44, 11);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y - 16);
  ctx.lineTo(x + w / 2, y - 34);
  ctx.lineTo(x + w * 0.92, y - 16);
  ctx.closePath();
  ctx.fillStyle = '#e63946';
  ctx.fill();
}

function drawBeam(ctx, o) {
  // flip: the beam sweeps left from a lighthouse on the right.
  const grad = o.flip
    ? ctx.createLinearGradient(o.x + o.w, o.y + 20, o.x, o.y + o.h)
    : ctx.createLinearGradient(o.x, o.y + 20, o.x + o.w, o.y + o.h);
  grad.addColorStop(0, 'rgba(255,209,102,0.85)');
  grad.addColorStop(1, 'rgba(255,209,102,0.05)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (o.flip) {
    ctx.moveTo(o.x + o.w, o.y + 8);
    ctx.lineTo(o.x, o.y - 6);
    ctx.lineTo(o.x, o.y + o.h);
    ctx.lineTo(o.x + o.w, o.y + 30);
  } else {
    ctx.moveTo(o.x, o.y + 8);
    ctx.lineTo(o.x + o.w, o.y - 6);
    ctx.lineTo(o.x + o.w, o.y + o.h);
    ctx.lineTo(o.x, o.y + 30);
  }
  ctx.closePath();
  ctx.fill();
}

function drawWarehouse(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = '#1b2440';
  rr(ctx, x, y + 22, w, h - 22, 4);
  ctx.fill();
  ctx.fillStyle = '#0f1526';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 24);
  ctx.lineTo(x + w / 2, y - 4);
  ctx.lineTo(x + w + 6, y + 24);
  ctx.closePath();
  ctx.fill();
  // Lit warehouse windows (identical in both panels).
  for (let row = 0; row < 2; row += 1) {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = (i + row) % 2 === 0 ? '#ffe29a' : '#334155';
      ctx.fillRect(x + 16 + i * (w - 40) / 5, y + 44 + row * 34, 22, 18);
    }
  }
  ctx.fillStyle = '#0b1020';
  ctx.fillRect(x + w * 0.4, y + h - 42, w * 0.2, 42);
}

function drawFuelTanks(ctx, o) {
  const { x, y, w, h } = o;
  for (let i = 0; i < 2; i += 1) {
    const tx = x + i * (w / 2 + 4);
    const tw = w / 2 - 4;
    ctx.fillStyle = i === 0 ? '#94a3b8' : '#64748b';
    rr(ctx, tx, y + 14, tw, h - 14, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(tx + tw / 2, y + 14, tw / 2, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e84393';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx + 3, y + h * 0.45);
    ctx.lineTo(tx + tw - 3, y + h * 0.45);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx + tw / 2 - 4, y - 2, 8, 12);
  }
}

function drawFloodlights(ctx, o) {
  const towers = [
    { x: o.x + 30, lit: true },
    { x: o.x + 260, lit: o.rightTowerLit !== false },
  ];
  for (const t of towers) {
    const topY = o.y + 12;
    const baseY = o.y + o.h;
    if (t.lit) {
      const cone = ctx.createLinearGradient(t.x, topY, t.x, baseY);
      cone.addColorStop(0, 'rgba(255,209,102,0.34)');
      cone.addColorStop(1, 'rgba(255,209,102,0.02)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(t.x - 16, topY + 16);
      ctx.lineTo(t.x + 16, topY + 16);
      ctx.lineTo(t.x + 58, baseY);
      ctx.lineTo(t.x - 58, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(t.x, topY + 18);
    ctx.lineTo(t.x, baseY);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    rr(ctx, t.x - 24, topY, 48, 20, 4);
    ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      circle(ctx, t.x - 16 + i * 11, topY + 10, 4.2, t.lit ? '#ffd166' : '#334155');
    }
  }
}

function drawLifebuoy(ctx, o) {
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h / 2;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, o.y + o.h);
  ctx.lineTo(cx, o.y + o.h + 22);
  ctx.stroke();
  circle(ctx, cx, cy, o.w * 0.46, '#f8fafc');
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = o.w * 0.2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, o.w * 0.36, i * Math.PI / 2 + 0.35, i * Math.PI / 2 + 1.15);
    ctx.stroke();
  }
  circle(ctx, cx, cy, o.w * 0.2, '#0e2a3a');
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, o.w * 0.2, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCrane(ctx, o) {
  const { x, y, w, h } = o;
  ctx.strokeStyle = o.color;
  ctx.fillStyle = o.color;
  ctx.lineWidth = 7;
  // Legs + tower.
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h);
  ctx.lineTo(x + w * 0.34, y + 26);
  ctx.moveTo(x + w * 0.62, y + h);
  ctx.lineTo(x + w * 0.4, y + 26);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    const t = i / 5;
    ctx.beginPath();
    ctx.moveTo(x + 12 + (w * 0.34 - 12) * t, y + h - (h - 26) * t);
    ctx.lineTo(x + w * 0.62 - (w * 0.62 - w * 0.4) * t, y + h - (h - 26) * t);
    ctx.stroke();
  }
  // Boom + counter-jib.
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 22);
  ctx.lineTo(x + w + 14, y + 10);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.37, y + 2);
  ctx.lineTo(x + w + 8, y + 10);
  ctx.moveTo(x + w * 0.37, y + 2);
  ctx.lineTo(x - 2, y + 20);
  ctx.stroke();
  // Cable + hook.
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.78, y + 13);
  ctx.lineTo(x + w * 0.78, y + 74);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + w * 0.78 - 6, y + 74, 12, 10);
  // Cab.
  ctx.fillStyle = o.color;
  rr(ctx, x + w * 0.3, y + 26, 30, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#17365d';
  ctx.fillRect(x + w * 0.3 + 4, y + 30, 22, 12);
}

function drawContainer(ctx, o) {
  const { x, y, w, h } = o;
  if (o.hanging) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + w * 0.5, y - 52);
    ctx.moveTo(x + w - 10, y);
    ctx.lineTo(x + w * 0.5, y - 52);
    ctx.stroke();
  }
  ctx.fillStyle = o.color;
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 7) * i, y + 4);
    ctx.lineTo(x + (w / 7) * i, y + h - 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  if (o.code) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.min(19, h * 0.3)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(o.code, x + w / 2, y + h * 0.62);
  }
}

function drawContainerStack(ctx, o) {
  o.colors.forEach((color, i) => {
    drawContainer(ctx, { x: o.x, y: o.y + i * (o.h / 3), w: o.w, h: o.h / 3 - 3, color, code: '' });
  });
}

function drawTruck(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = '#f4f6f8';
  rr(ctx, x, y, w * 0.62, h * 0.62, 5);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 4, y + 4, w * 0.62 - 8, h * 0.62 - 8);
  ctx.fillStyle = o.color === '#f4f6f8' ? '#e63946' : o.color;
  rr(ctx, x + w * 0.64, y + h * 0.18, w * 0.34, h * 0.44, 6);
  ctx.fill();
  ctx.fillStyle = '#17365d';
  ctx.fillRect(x + w * 0.7, y + h * 0.24, w * 0.2, h * 0.18);
  ctx.fillStyle = '#111827';
  circle(ctx, x + w * 0.18, y + h * 0.72, h * 0.14, '#111827');
  circle(ctx, x + w * 0.78, y + h * 0.72, h * 0.14, '#111827');
  circle(ctx, x + w * 0.18, y + h * 0.72, h * 0.06, '#cbd5e1');
  circle(ctx, x + w * 0.78, y + h * 0.72, h * 0.06, '#cbd5e1');
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + w * 0.95, y + h * 0.42, 5, 9);
}

function drawForklift(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = o.color;
  rr(ctx, x + w * 0.12, y + h * 0.38, w * 0.55, h * 0.4, 6);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + w * 0.2, y + h * 0.05, w * 0.34, h * 0.36);
  // Mast + forks + crate.
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + w * 0.72, y + h * 0.04, 7, h * 0.74);
  ctx.fillRect(x + w * 0.72, y + h * 0.74, w * 0.26, 6);
  if (o.crate !== false) {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + w * 0.76, y + h * 0.44, w * 0.22, h * 0.3);
    ctx.strokeStyle = '#78350f';
    ctx.strokeRect(x + w * 0.76, y + h * 0.44, w * 0.22, h * 0.3);
  }
  circle(ctx, x + w * 0.26, y + h * 0.82, h * 0.12, '#111827');
  circle(ctx, x + w * 0.6, y + h * 0.82, h * 0.12, '#111827');
}

function drawCat(ctx, o) {
  const { x, y, w, h } = o;
  const cx = x + w / 2;
  // Tail.
  ctx.strokeStyle = o.color;
  ctx.lineWidth = Math.max(5, w * 0.08);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.86, y + h * 0.72);
  ctx.quadraticCurveTo(x + w * 1.08, y + h * 0.4, x + w * 0.94, y + h * 0.14);
  ctx.stroke();
  // Body (sitting, giant and unmistakable).
  ctx.fillStyle = o.color;
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.66, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + tall unmistakable ears.
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.27, y + h * 0.22);
  ctx.lineTo(cx - w * 0.32, y - h * 0.16);
  ctx.lineTo(cx - w * 0.06, y + h * 0.06);
  ctx.moveTo(cx + w * 0.27, y + h * 0.22);
  ctx.lineTo(cx + w * 0.32, y - h * 0.16);
  ctx.lineTo(cx + w * 0.06, y + h * 0.06);
  ctx.fill();
  circle(ctx, cx, y + h * 0.24, w * 0.27, o.color);
  // Face.
  ctx.fillStyle = '#111827';
  circle(ctx, cx - w * 0.1, y + h * 0.22, Math.max(2.4, w * 0.035), '#111827');
  circle(ctx, cx + w * 0.1, y + h * 0.22, Math.max(2.4, w * 0.035), '#111827');
  ctx.beginPath();
  ctx.moveTo(cx - 4, y + h * 0.3);
  ctx.lineTo(cx + 4, y + h * 0.3);
  ctx.lineTo(cx, y + h * 0.36);
  ctx.closePath();
  ctx.fillStyle = '#e63946';
  ctx.fill();
  // Stripes + paws.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.2 + i * w * 0.18, y + h * 0.52);
    ctx.lineTo(cx - w * 0.16 + i * w * 0.18, y + h * 0.66);
    ctx.stroke();
  }
  ctx.fillStyle = o.color;
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.18, y + h * 0.96, w * 0.13, h * 0.07, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.18, y + h * 0.96, w * 0.13, h * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGulls(ctx, o) {
  const spots = [
    { x: 176, y: 62 }, { x: 262, y: 42 }, { x: 356, y: 66 }, { x: 448, y: 44 }, { x: 538, y: 74 },
  ];
  ctx.lineCap = 'round';
  spots.slice(0, o.count).forEach((g) => {
    // Dark under-stroke so white gulls stay countable against clouds.
    for (const [style, width] of [['rgba(15,23,42,0.55)', 7], ['#ffffff', 4]]) {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(g.x - 22, g.y + 6);
      ctx.quadraticCurveTo(g.x - 8, g.y - 8, g.x, g.y + 2);
      ctx.quadraticCurveTo(g.x + 8, g.y - 8, g.x + 22, g.y + 6);
      ctx.stroke();
    }
    circle(ctx, g.x, g.y + 3, 3.4, '#ffffff');
  });
}

function drawFishingBoat(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = o.hull;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h * 0.42);
  ctx.lineTo(x + w - 4, y + h * 0.42);
  ctx.lineTo(x + w * 0.82, y + h);
  ctx.lineTo(x + w * 0.18, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f6f8';
  ctx.fillRect(x + 4, y + h * 0.42, w - 8, 5);
  // Cabin + mast + net.
  rr(ctx, x + w * 0.58, y + h * 0.12, w * 0.3, h * 0.3, 4);
  ctx.fillStyle = '#fef3c7';
  ctx.fill();
  ctx.fillStyle = '#17365d';
  ctx.fillRect(x + w * 0.63, y + h * 0.17, w * 0.18, h * 0.13);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, y + h * 0.42);
  ctx.lineTo(x + w * 0.34, y - h * 0.16);
  ctx.lineTo(x + w * 0.58, y + h * 0.12);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  circle(ctx, x + w * 0.2, y + h * 0.3, 7, '#e63946');
  circle(ctx, x + w * 0.3, y + h * 0.26, 6, '#ffd166');
}

function drawClockTower(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = '#334155';
  rr(ctx, x, y + 34, w, h - 34, 5);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 38);
  ctx.lineTo(x + w / 2, y - 2);
  ctx.lineTo(x + w + 5, y + 38);
  ctx.closePath();
  ctx.fill();
  // Clock face: hour hand is the difference (6:00 vs 12:00).
  const cx = x + w / 2;
  const cy = y + 74;
  circle(ctx, cx, cy, 29, '#ffffff');
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 29, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 23, cy - Math.cos(a) * 23);
    ctx.lineTo(cx + Math.sin(a) * 27, cy - Math.cos(a) * 27);
    ctx.stroke();
  }
  const hourAngle = ((o.hour % 12) / 12) * Math.PI * 2;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourAngle) * 16, cy - Math.cos(hourAngle) * 16);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 23);
  ctx.stroke();
  circle(ctx, cx, cy, 3.6, '#e63946');
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + w * 0.36, y + 150, w * 0.28, 34);
}

function drawSign(ctx, o) {
  const { x, y, w, h } = o;
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + 14, y + h, 8, 26);
  ctx.fillRect(x + w - 22, y + h, 8, 26);
  ctx.fillStyle = o.color;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${h * 0.52}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.text, x + w / 2, y + h / 2 + 2);
  ctx.textBaseline = 'alphabetic';
}

function drawLamps(ctx, o) {
  const positions = [];
  for (let i = 0; i < 6; i += 1) positions.push(o.x + 20 + i * ((o.w - 40) / 5));
  positions.slice(0, o.count).forEach((lx) => {
    const glow = ctx.createRadialGradient(lx, o.y + 16, 2, lx, o.y + 16, 44);
    glow.addColorStop(0, 'rgba(255,209,102,0.75)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 44, o.y - 28, 88, 88);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, o.y + 22);
    ctx.lineTo(lx, o.y + o.h);
    ctx.stroke();
    circle(ctx, lx, o.y + 16, 9, '#ffd166');
  });
}

function drawBollards(ctx, o) {
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 4; i += 1) {
    const bx = o.x + i * 58;
    rr(ctx, bx, o.y, 18, o.h, 4);
    ctx.fill();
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
  lifebuoy: drawLifebuoy,
};

function ringEllipse(ctx, b, stroke, width, dashed, pulse = 0) {
  // A slim rounded-rectangle ring hugging the target object, so the marker
  // reads as a precise pointer instead of covering the artwork. A dark
  // under-stroke keeps gold and cyan readable on pale and dark skies.
  // Each found difference draws exactly one ring per panel, so the marker
  // count on screen always equals the Found counter.
  const pad = 5 + pulse;
  ctx.save();
  if (dashed) ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.roundRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, 12);
  ctx.strokeStyle = 'rgba(20,16,8,0.55)';
  ctx.lineWidth = width + 2.2;
  ctx.stroke();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export function drawPanel(ctx, scene, game, side, nowMs = 0) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawBackground(ctx, scene);
  const objects = [...scene.objects].filter((o) => o.visible).sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const o of objects) {
    const paint = PAINTERS[o.type];
    if (paint) paint(ctx, o);
  }
  if (!game || !game.level) return;
  const level = game.level;
  // Slim gold rings on found differences — the object stays visible inside.
  for (const d of level.differences) {
    if (!d.found) continue;
    const boxes = side === 'left' ? d.leftBoxes : d.rightBoxes;
    const fresh = game.feedback && game.feedback.type === 'found' && game.feedback.diff.id === d.id;
    const pulse = fresh ? Math.max(0, 4 - (nowMs - game.feedbackAt) / 110) : 0;
    for (const b of boxes) ringEllipse(ctx, b, '#ffd166', 2.6, false, pulse);
  }
  // Cyan dashed hint ring — unmistakably different from a gold find ring.
  if (level.hint && !level.hint.found) {
    const boxes = side === 'left' ? level.hint.leftBoxes : level.hint.rightBoxes;
    const pulse = 1.2 + Math.sin(nowMs / 220) * 1.1;
    for (const b of boxes) ringEllipse(ctx, b, '#22d3ee', 3.4, true, pulse);
  }
  // Wrong-click flash.
  if (game.feedback && game.feedback.type === 'wrong' && game.feedback.side === side) {
    const age = nowMs - game.feedbackAt;
    if (age < 650) {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const { x, y } = game.feedback;
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 13);
      ctx.lineTo(x + 13, y + 13);
      ctx.moveTo(x + 13, y - 13);
      ctx.lineTo(x - 13, y + 13);
      ctx.stroke();
      ctx.restore();
    }
  }
}
