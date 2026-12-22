// Original canvas art for The Cartographer's Vault.
// One Victorian cartographer's study at night, drawn fresh every frame:
// moonlit window, fireplace, atlas bookshelf, great sea chart, stopped
// grandfather clock, star painting, wall safe, desk with dial drawer,
// brass globe and the triple-locked vault door. Warm lamplight against
// cool moonlight, everything labelled in-world so a screenshot reads
// at thumbnail size.

import { PALETTE as P, FONTS, HOTSPOTS } from './config.js';

// ---- small drawing helpers ----------------------------------------------

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, color, width = 2) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align = 'center', font = FONTS.display, weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// Deterministic pseudo-random from a seed, so art is stable frame to frame.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function woodPlanks(ctx, x, y, w, h, base, dark, count, vertical = false) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.5;
  for (let i = 1; i < count; i += 1) {
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(x + (w / count) * i, y);
      ctx.lineTo(x + (w / count) * i, y + h);
    } else {
      ctx.moveTo(x, y + (h / count) * i);
      ctx.lineTo(x + w, y + (h / count) * i);
    }
    ctx.stroke();
  }
}

function plaque(ctx, cx, y, label) {
  const w = ctx.measureText(label).width;
  ctx.font = `bold 13px ${FONTS.display}`;
  const tw = ctx.measureText(label).width + 22;
  fillRR(ctx, cx - tw / 2, y - 11, tw, 22, 4, '#2a1c0e');
  strokeRR(ctx, cx - tw / 2, y - 11, tw, 22, 4, P.brass, 1.5);
  text(ctx, label, cx, y + 1, 13, P.brassBright, 'center', FONTS.display, 'bold');
  return w;
}

// ---- the room shell ------------------------------------------------------

function drawShell(ctx, t) {
  // Back wall: deep teal panelling.
  const wall = ctx.createLinearGradient(0, 56, 0, 560);
  wall.addColorStop(0, '#2b4a47');
  wall.addColorStop(0.7, P.wallTeal);
  wall.addColorStop(1, P.wallTealDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, 1280, 504);
  // Wall panels.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    ctx.strokeRect(24 + i * 212, 76, 188, 300);
    ctx.strokeStyle = 'rgba(255,235,190,0.07)';
    ctx.strokeRect(28 + i * 212, 80, 180, 292);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  }
  // Wainscot rail + skirting.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 392, 1280, 10);
  ctx.fillRect(0, 536, 1280, 24);
  ctx.fillStyle = 'rgba(255,220,160,0.10)';
  ctx.fillRect(0, 392, 1280, 2);
  // Floor boards in perspective.
  const floor = ctx.createLinearGradient(0, 560, 0, 632);
  floor.addColorStop(0, '#4a2f1a');
  floor.addColorStop(1, '#2e1c0f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 72);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 560);
    ctx.lineTo(640 + i * 118, 632);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 592); ctx.lineTo(1280, 592); ctx.stroke();
  // Ceiling beam shadow at the very top of the room.
  const ceil = ctx.createLinearGradient(0, 56, 0, 110);
  ceil.addColorStop(0, 'rgba(0,0,0,0.55)');
  ceil.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 56, 1280, 54);
  // Hanging brass lamp, centre top.
  ctx.strokeStyle = '#1c130a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 56); ctx.lineTo(640, 92); ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.moveTo(606, 118); ctx.lineTo(674, 118); ctx.lineTo(656, 92); ctx.lineTo(624, 92);
  ctx.closePath(); ctx.fill();
  const flicker = 0.9 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13.7) * 0.03;
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath(); ctx.ellipse(640, 120, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 640, 150, 330, 'rgba(255,184,92,0.55)', 0.5 * flicker);
}

// ---- window, fireplace ---------------------------------------------------

function drawWindow(ctx, t) {
  const { x, y, w, h } = { x: 52, y: 92, w: 178, h: 258 };
  shadowEllipse(ctx, x + w / 2, y + h + 14, w / 2, 10, 0.3);
  fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 8, P.woodDark);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0b1526');
  sky.addColorStop(0.75, P.nightSky);
  sky.addColorStop(1, '#1d3350');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars.
  const rnd = seeded(42);
  ctx.fillStyle = '#e8f0fa';
  for (let i = 0; i < 46; i += 1) {
    const sx = x + 6 + rnd() * (w - 12);
    const sy = y + 6 + rnd() * (h * 0.62);
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    ctx.fillRect(sx, sy, rnd() > 0.85 ? 2.4 : 1.4, rnd() > 0.85 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // Moon with halo.
  glow(ctx, x + 128, y + 58, 86, 'rgba(180,205,240,0.7)', 0.55);
  ctx.fillStyle = P.moon;
  ctx.beginPath(); ctx.arc(x + 128, y + 58, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,170,200,0.55)';
  [[-8, -6, 6], [9, 8, 4.5], [2, -14, 3.5], [-14, 10, 3]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(x + 128 + dx, y + 58 + dy, r, 0, Math.PI * 2); ctx.fill();
  });
  // Harbour silhouette + water glints.
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(x, y + h - 52);
  ctx.lineTo(x + 46, y + h - 78); ctx.lineTo(x + 78, y + h - 60);
  ctx.lineTo(x + 118, y + h - 84); ctx.lineTo(x + w, y + h - 58);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,245,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i += 1) {
    const gy = y + h - 40 + i * 5.5;
    const gx = x + 96 + Math.sin(t * 1.4 + i) * 8;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 34 - i * 2, gy); ctx.stroke();
  }
  // Masts.
  ctx.strokeStyle = '#060b14';
  ctx.lineWidth = 3;
  [[34, 96], [150, 80]].forEach(([mx, mh]) => {
    ctx.beginPath(); ctx.moveTo(x + mx, y + h - 52); ctx.lineTo(x + mx, y + h - 52 - mh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + mx - 16, y + h - 52 - mh + 22); ctx.lineTo(x + mx + 16, y + h - 52 - mh + 22); ctx.stroke();
  });
  // Frame mullions + brass bars.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 3); ctx.lineTo(x + w, y + h / 3);
  ctx.moveTo(x, y + (2 * h) / 3); ctx.lineTo(x + w, y + (2 * h) / 3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,0.65)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y + 4); ctx.lineTo(x + (w / 5) * i, y + h - 4); ctx.stroke();
  }
  // Curtains.
  ctx.fillStyle = '#5d2430';
  [[x - 6, 1], [x + w - 26, -1]].forEach(([cx]) => {
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.quadraticCurveTo(cx + 30, y + h * 0.45, cx + 12, y + h + 4);
    ctx.lineTo(cx - 4, y + h + 4);
    ctx.closePath(); ctx.fill();
  });
  // Moonlight shaft into the room.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#bcd4f2';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h); ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + w + 190, 632); ctx.lineTo(x + 90, 632);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawFireplace(ctx, t) {
  const x = 40; const y = 402; const w = 196; const h = 182;
  shadowEllipse(ctx, x + w / 2, y + h + 6, w / 2 + 8, 10, 0.4);
  // Stone surround.
  fillRR(ctx, x, y, w, h, 6, '#4c4238');
  const rnd = seeded(7);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row += 1) {
    ctx.beginPath(); ctx.moveTo(x, y + row * 30); ctx.lineTo(x + w, y + row * 30); ctx.stroke();
    for (let col = 0; col < 4; col += 1) {
      const bx = x + ((col + (row % 2) * 0.5) * w) / 4;
      ctx.beginPath(); ctx.moveTo(bx, y + row * 30); ctx.lineTo(bx, y + row * 30 + 30); ctx.stroke();
    }
  }
  void rnd;
  // Mantel shelf with candlesticks and a tiny ship model.
  fillRR(ctx, x - 10, y - 14, w + 20, 16, 3, P.wood);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x - 10, y + 2, w + 20, 4);
  [x + 26, x + w - 26].forEach((cx) => {
    ctx.fillStyle = P.brass;
    ctx.fillRect(cx - 3, y - 38, 6, 24);
    ctx.fillStyle = P.cream;
    ctx.fillRect(cx - 4, y - 56, 8, 20);
    const fl = Math.sin(t * 9 + cx) * 1.6;
    ctx.fillStyle = P.fireYellow;
    ctx.beginPath(); ctx.ellipse(cx + fl, y - 62, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, cx, y - 60, 44, 'rgba(255,190,90,0.6)', 0.5);
  });
  // Ship model on the mantel.
  const sx = x + w / 2;
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(sx, y - 14); ctx.lineTo(sx, y - 62); ctx.stroke();
  ctx.fillStyle = P.parchment;
  ctx.beginPath(); ctx.moveTo(sx + 2, y - 60); ctx.lineTo(sx + 26, y - 34); ctx.lineTo(sx + 2, y - 34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 2, y - 54); ctx.lineTo(sx - 22, y - 34); ctx.lineTo(sx - 2, y - 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.beginPath();
  ctx.moveTo(sx - 34, y - 30); ctx.lineTo(sx + 34, y - 30); ctx.lineTo(sx + 24, y - 15); ctx.lineTo(sx - 24, y - 15);
  ctx.closePath(); ctx.fill();
  // Firebox.
  const fx = x + 34; const fy = y + 52; const fw = w - 68; const fh = h - 66;
  fillRR(ctx, fx, fy, fw, fh, 40, '#150c06');
  glow(ctx, x + w / 2, fy + fh - 34, 130, 'rgba(255,130,50,0.65)', 0.55);
  // Logs.
  ctx.fillStyle = '#2e1a0c';
  [[-34, 0, 0.25], [8, 4, -0.2], [-12, -8, 0.05]].forEach(([dx, dy, rot]) => {
    ctx.save();
    ctx.translate(x + w / 2 + dx, fy + fh - 18 + dy);
    ctx.rotate(rot);
    fillRR(ctx, -34, -7, 68, 14, 7, '#2e1a0c');
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.ellipse(34, 0, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // Flames, three tongues.
  const flame = (cx, base, height, width, color, phase) => {
    const sway = Math.sin(t * 6 + phase) * 5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - width, base);
    ctx.quadraticCurveTo(cx - width * 0.4, base - height * 0.55, cx + sway, base - height);
    ctx.quadraticCurveTo(cx + width * 0.5, base - height * 0.5, cx + width, base);
    ctx.closePath(); ctx.fill();
  };
  const base = fy + fh - 16;
  flame(x + w / 2 - 26, base, 66 + Math.sin(t * 8) * 7, 20, P.fireOrange, 0);
  flame(x + w / 2 + 24, base, 58 + Math.cos(t * 7) * 7, 17, P.fireOrange, 2);
  flame(x + w / 2, base, 84 + Math.sin(t * 9 + 1) * 8, 24, '#ffab3c', 4);
  flame(x + w / 2, base, 52, 13, P.fireYellow, 1);
  // Embers.
  const ernd = seeded(Math.floor(t * 3));
  ctx.fillStyle = '#ffcf7a';
  for (let i = 0; i < 8; i += 1) {
    ctx.globalAlpha = 0.4 + ernd() * 0.6;
    ctx.fillRect(x + w / 2 - 40 + ernd() * 80, base - 20 - ernd() * 60, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  plaque(ctx, x + w / 2, y + h + 22, 'FIREPLACE');
}

// ---- bookshelf, chart, clock, painting -----------------------------------

const SPINE_COLORS = ['#7a3327', '#2e4a6b', '#3f6038', '#6b4a1f', '#4a2e5d', '#8a6a2a', '#5d2430', '#274d4a'];

function drawBookshelf(ctx) {
  const x = 248; const y = 104; const w = 184; const h = 372;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 6, 10, 0.4);
  fillRR(ctx, x - 6, y - 10, w + 12, h + 16, 6, P.woodDark);
  fillRR(ctx, x, y, w, h, 3, '#241407');
  const rnd = seeded(1234);
  const shelfRows = 4;
  for (let row = 0; row < shelfRows; row += 1) {
    const sy = y + 14 + row * ((h - 20) / shelfRows);
    const sh = (h - 20) / shelfRows;
    let bx = x + 10;
    while (bx < x + w - 22) {
      const bw = 13 + rnd() * 12;
      const bh = sh - 26 - rnd() * 14;
      const color = SPINE_COLORS[Math.floor(rnd() * SPINE_COLORS.length)];
      const lean = rnd() > 0.93;
      ctx.save();
      if (lean) { ctx.translate(bx, sy + sh - 14); ctx.rotate(0.16); ctx.translate(-bx, -(sy + sh - 14)); }
      fillRR(ctx, bx, sy + sh - 14 - bh, bw, bh, 2, color);
      ctx.fillStyle = 'rgba(240,201,106,0.8)';
      ctx.fillRect(bx + 2, sy + sh - 14 - bh + 8, bw - 4, 2.4);
      ctx.fillRect(bx + 2, sy + sh - 14 - bh + 16, bw - 4, 1.6);
      ctx.fillRect(bx + 2, sy + sh - 26, bw - 4, 2.4);
      ctx.restore();
      bx += bw + 2.5;
      if (rnd() > 0.9) bx += 12; // gap with a horizontal stack sometimes
    }
    // Shelf board.
    ctx.fillStyle = P.wood;
    ctx.fillRect(x + 4, sy + sh - 14, w - 8, 9);
    ctx.fillStyle = 'rgba(255,220,160,0.14)';
    ctx.fillRect(x + 4, sy + sh - 14, w - 8, 2);
  }
  // The gold-lettered atlas, pulled slightly out on the second shelf.
  const gx = x + 62; const gy = y + 14 + (h - 20) / 4;
  fillRR(ctx, gx, gy + 8, 34, 62, 3, '#5d2430');
  strokeRR(ctx, gx, gy + 8, 34, 62, 3, P.brassBright, 2);
  text(ctx, 'TIME', gx + 17, gy + 26, 12, P.brassBright, 'center', FONTS.display, 'bold');
  text(ctx, 'IS THE', gx + 17, gy + 40, 10, P.brassBright, 'center', FONTS.display, 'bold');
  text(ctx, '1st KEY', gx + 17, gy + 54, 11, P.brassBright, 'center', FONTS.display, 'bold');
}

function drawChart(ctx) {
  const x = 456; const y = 96; const w = 212; const h = 208;
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2, 9, 0.3);
  fillRR(ctx, x - 7, y - 7, w + 14, h + 14, 4, P.woodDark);
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#ecd9ab');
  paper.addColorStop(1, '#d9c08a');
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);
  // Coastline blobs.
  ctx.fillStyle = 'rgba(120,150,110,0.55)';
  const blob = (cx, cy, r, seed) => {
    const rnd = seeded(seed);
    ctx.beginPath();
    for (let i = 0; i <= 9; i += 1) {
      const a = (i / 9) * Math.PI * 2;
      const rad = r * (0.65 + rnd() * 0.55);
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad * 0.72;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };
  blob(x + 52, y + 58, 40, 11);
  blob(x + 164, y + 46, 30, 23);
  blob(x + 150, y + 150, 44, 37);
  blob(x + 44, y + 162, 28, 51);
  // Sea shading + rhumb lines from a compass rose.
  ctx.strokeStyle = 'rgba(90,120,150,0.35)';
  ctx.lineWidth = 1.2;
  const cxr = x + 106; const cyr = y + 104;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cxr, cyr);
    ctx.lineTo(cxr + Math.cos(a) * 120, cyr + Math.sin(a) * 120);
    ctx.stroke();
  }
  drawCompassRose(ctx, cxr, cyr, 26);
  // Dashed route.
  ctx.strokeStyle = P.red;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 170);
  ctx.quadraticCurveTo(x + 96, y + 96, x + 150, y + 128);
  ctx.quadraticCurveTo(x + 180, y + 146, x + 186, y + 66);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, '✕', x + 188, y + 60, 20, P.red, 'center', FONTS.display, 'bold');
  // Title + the circled numbers, big and in plain sight.
  text(ctx, 'THE HARBOUR CHART', x + w / 2, y + 18, 15, '#4a3418', 'center', FONTS.display, 'bold');
  ctx.fillStyle = 'rgba(255,250,230,0.75)';
  fillRR(ctx, x + 18, y + h - 44, w - 36, 34, 4, 'rgba(255,250,230,0.8)');
  strokeRR(ctx, x + 18, y + h - 44, w - 36, 34, 4, '#8a6a3a', 1.6);
  text(ctx, 'MERIDIAN', x + 52, y + h - 27, 11, '#4a3418', 'center', FONTS.display, 'bold');
  text(ctx, '28', x + 102, y + h - 27, 24, P.red, 'center', FONTS.display, 'bold');
  text(ctx, '·', x + 122, y + h - 27, 20, '#4a3418');
  text(ctx, 'PARALLEL', x + 146, y + h - 27, 10, '#4a3418', 'center', FONTS.display, 'bold');
  text(ctx, '06', x + 182, y + h - 27, 24, P.red, 'center', FONTS.display, 'bold');
  // Red rings around the numbers.
  ctx.strokeStyle = P.red;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x + 102, y + h - 27, 21, 15, -0.12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 182, y + h - 27, 20, 15, 0.1, 0, Math.PI * 2); ctx.stroke();
  plaque(ctx, x + w / 2, y + h + 28, 'GREAT SEA CHART');
}

export function drawCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 8; i += 1) {
    const long = i % 2 === 0;
    const len = long ? r : r * 0.55;
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = long ? '#8a5a22' : '#b98a44';
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(r * 0.14, 0);
    ctx.lineTo(0, r * 0.14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(-r * 0.14, 0);
    ctx.lineTo(0, r * 0.14);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawClock(ctx) {
  const x = 686; const y = 88; const w = 82; const h = 392;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 8, 9, 0.4);
  // Case.
  fillRR(ctx, x, y + 26, w, h - 26, 6, P.woodDark);
  fillRR(ctx, x + 5, y + 31, w - 10, h - 36, 4, P.wood);
  // Hood arch.
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 22, x + w + 4, y + 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 2, 6, 0, Math.PI * 2); ctx.fill();
  // Face.
  const cx = x + w / 2; const cy = y + 74; const r = 34;
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11), 10.5, '#3a2a14', 'center', FONTS.display, 'bold');
  });
  // Hands stopped at 7:42 — the clue in plain sight.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (42 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241407';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 17, cy + Math.sin(hourA) * 17); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 25, cy + Math.sin(minA) * 25); ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(cx, cy, 4.4, 0, Math.PI * 2); ctx.fill();
  // A small engraved plate under the face reads the time aloud.
  fillRR(ctx, cx - 30, cy + r + 12, 60, 20, 3, '#2a1c0e');
  strokeRR(ctx, cx - 30, cy + r + 12, 60, 20, 3, P.brass, 1.2);
  text(ctx, '7 : 42', cx, cy + r + 23, 15, P.brassBright, 'center', FONTS.mono, 'bold');
  // Glass trunk: pendulum still, weights.
  const tx = x + 14; const ty = y + 158; const tw = w - 28; const th = h - 196;
  fillRR(ctx, tx, ty, tw, th, 4, '#1a1208');
  strokeRR(ctx, tx, ty, tw, th, 4, P.woodDark, 4);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, ty + 8); ctx.lineTo(cx + 13, ty + th - 52); ctx.stroke();
  const bob = ctx.createRadialGradient(cx + 10, ty + th - 48, 2, cx + 13, ty + th - 44, 17);
  bob.addColorStop(0, P.brassBright);
  bob.addColorStop(1, P.brassDark);
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(cx + 13, ty + th - 44, 15, 0, Math.PI * 2); ctx.fill();
  [tx + 9, tx + tw - 9].forEach((wx) => {
    ctx.strokeStyle = 'rgba(201,151,63,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(wx, ty + 4); ctx.lineTo(wx, ty + 74); ctx.stroke();
    fillRR(ctx, wx - 5, ty + 74, 10, 30, 4, P.brassDark);
  });
  // Glass sheen.
  ctx.fillStyle = 'rgba(200,225,250,0.10)';
  ctx.beginPath();
  ctx.moveTo(tx + 4, ty + th); ctx.lineTo(tx + 22, ty); ctx.lineTo(tx + 34, ty); ctx.lineTo(tx + 16, ty + th);
  ctx.closePath(); ctx.fill();
  // Base.
  fillRR(ctx, x - 4, y + h - 26, w + 8, 26, 4, P.woodDark);
  plaque(ctx, cx, y + h + 26, 'CLOCK · 7:42');
}

export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.arc(size * 0.45, -size * 0.25, size * 0.82, 0, Math.PI * 2);
    ctx.fill('evenodd');
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? size : size * 0.45;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r; const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'wave') {
    ctx.lineWidth = size * 0.34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-size, size * 0.25);
    ctx.quadraticCurveTo(-size * 0.5, -size * 0.75, 0, size * 0.25);
    ctx.quadraticCurveTo(size * 0.5, size * 1.0, size, size * 0.25);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPainting(ctx, state) {
  const x = 786; const y = 96; const w = 150; const h = 158;
  shadowEllipse(ctx, x + w / 2, y + h + 10, w / 2, 8, 0.3);
  fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 4, '#6b4a1f');
  strokeRR(ctx, x - 8, y - 8, w + 16, h + 16, 4, P.brass, 2.5);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#16263f');
  sky.addColorStop(0.65, '#27405e');
  sky.addColorStop(1, '#1d3a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(99);
  ctx.fillStyle = '#e8f0fa';
  for (let i = 0; i < 30; i += 1) {
    ctx.globalAlpha = 0.3 + rnd() * 0.7;
    ctx.fillRect(x + 4 + rnd() * (w - 8), y + 4 + rnd() * h * 0.5, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  // The three marks, large: moon, star, wave.
  drawSymbol(ctx, 'moon', x + 34, y + 38, 17, '#f2e3ae');
  drawSymbol(ctx, 'star', x + 78, y + 32, 15, '#ffe9a8');
  drawSymbol(ctx, 'wave', x + 118, y + 40, 15, '#9fd0e8');
  // Harbour + ships.
  ctx.fillStyle = '#0c1626';
  ctx.beginPath();
  ctx.moveTo(x, y + h - 34);
  ctx.quadraticCurveTo(x + w * 0.4, y + h - 52, x + w, y + h - 30);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,245,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 18 + i * 30, y + h - 16 + (i % 2) * 5);
    ctx.lineTo(x + 40 + i * 30, y + h - 16 + (i % 2) * 5);
    ctx.stroke();
  }
  const revealed = state.clues.includes('lensWriting');
  if (revealed) {
    fillRR(ctx, x + 8, y + h - 58, w - 16, 22, 3, 'rgba(240,230,200,0.92)');
    text(ctx, 'MOON → STAR → WAVE', x + w / 2, y + h - 46, 11, '#3a2a14', 'center', FONTS.display, 'bold');
  } else {
    ctx.fillStyle = 'rgba(232,213,168,0.28)';
    text(ctx, '· · · · · · · · · ·', x + w / 2, y + h - 46, 15, 'rgba(232,213,168,0.4)');
  }
  plaque(ctx, x + w / 2, y + h + 28, 'STAR PAINTING');
}

// ---- safe, fuse box, door -------------------------------------------------

export function drawKeypadGrid(ctx, x, y, w, h, opts = {}) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  const gap = 6;
  const kw = (w - gap * 2) / 3;
  const kh = (h - gap * 3) / 4;
  const regions = [];
  keys.forEach((key, i) => {
    const kx = x + (i % 3) * (kw + gap);
    const ky = y + Math.floor(i / 3) * (kh + gap);
    const lit = opts.lit !== false;
    const pressed = opts.pressed === key;
    const grad = ctx.createLinearGradient(kx, ky, kx, ky + kh);
    grad.addColorStop(0, pressed ? '#8a6a34' : lit ? '#4a4238' : '#332e28');
    grad.addColorStop(1, pressed ? '#6b4f24' : lit ? '#2e2822' : '#211d19');
    fillRR(ctx, kx, ky, kw, kh, 6, grad);
    strokeRR(ctx, kx, ky, kw, kh, 6, lit ? P.brass : '#554c40', 1.6);
    text(ctx, key, kx + kw / 2, ky + kh / 2 + 1, Math.min(26, kh * 0.52),
      lit ? P.cream : '#7a7264', 'center', FONTS.mono, 'bold');
    regions.push({ id: `key:${key}`, x: kx, y: ky, w: kw, h: kh });
  });
  return regions;
}

function drawSafe(ctx, state) {
  const x = 792; const y = 292; const w = 146; const h = 184;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 6, 9, 0.4);
  // Iron body.
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#4a4f57');
  body.addColorStop(0.5, P.iron);
  body.addColorStop(1, '#2b2e33');
  fillRR(ctx, x, y, w, h, 10, body);
  strokeRR(ctx, x, y, w, h, 10, '#17191c', 3);
  // Rivets.
  ctx.fillStyle = P.ironLight;
  [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12], [12, h / 2], [w - 12, h / 2]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 4, 0, Math.PI * 2); ctx.fill();
  });
  text(ctx, 'MARLOW & SONS', x + w / 2, y + 22, 12.5, '#c8ccd2', 'center', FONTS.display, 'bold');
  if (state.locks.safe) {
    // Open door swung aside, empty lit interior.
    fillRR(ctx, x + 14, y + 36, w - 28, h - 58, 6, '#14161a');
    glow(ctx, x + w / 2, y + h / 2, 70, 'rgba(255,200,110,0.5)', 0.35);
    text(ctx, 'EMPTY', x + w / 2, y + h / 2 + 6, 17, '#8a8f96', 'center', FONTS.display, 'bold');
    ctx.save();
    ctx.translate(x + 8, y + h / 2);
    ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    fillRR(ctx, -w + 30, -(h - 58) / 2, w - 30, h - 58, 8, '#3c4046');
    strokeRR(ctx, -w + 30, -(h - 58) / 2, w - 30, h - 58, 8, '#17191c', 3);
    ctx.restore();
  } else {
    // Door plate, display, keypad, handle wheel.
    fillRR(ctx, x + 12, y + 34, w - 24, h - 48, 8, '#34383f');
    strokeRR(ctx, x + 12, y + 34, w - 24, h - 48, 8, '#1c1e22', 2.5);
    const lit = state.fuseInserted;
    fillRR(ctx, x + 30, y + 44, w - 60, 24, 4, lit ? '#2a1c08' : '#101214');
    strokeRR(ctx, x + 30, y + 44, w - 60, 24, 4, lit ? P.brass : '#3c4046', 1.6);
    const shown = lit ? (state.keypadEntry.padEnd(4, '·')) : '— — — —';
    text(ctx, shown.split('').join(' '), x + w / 2, y + 57, 17,
      lit ? P.lampGlow : '#565b62', 'center', FONTS.mono, 'bold');
    drawKeypadGrid(ctx, x + 34, y + 76, w - 68, 74, { lit });
    // Spoked handle.
    const hx = x + w / 2; const hy = y + h - 34;
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * 15, hy + Math.sin(a) * 15); ctx.stroke();
    }
    ctx.fillStyle = P.brassDark;
    ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill();
    if (!lit) text(ctx, 'NO POWER', x + w / 2, y + h - 66, 12, '#e08a7a', 'center', FONTS.display, 'bold');
  }
  plaque(ctx, x + w / 2, y + h + 24, state.locks.safe ? 'II · SAFE OPEN ✓' : 'II · SAFE KEYPAD');
}

function drawFuseBox(ctx, state) {
  const x = 948; const y = 268; const w = 44; const h = 86;
  fillRR(ctx, x, y, w, h, 5, '#2e2a24');
  strokeRR(ctx, x, y, w, h, 5, P.brassDark, 2);
  text(ctx, 'FUSE', x + w / 2, y + 14, 11, P.parchmentDim, 'center', FONTS.display, 'bold');
  // Slot.
  fillRR(ctx, x + 12, y + 26, 20, 38, 4, '#14100a');
  if (state.fuseInserted) {
    glow(ctx, x + w / 2, y + 45, 34, 'rgba(255,200,110,0.6)', 0.5);
    ctx.fillStyle = 'rgba(190,225,250,0.85)';
    fillRR(ctx, x + 16, y + 30, 12, 30, 5, 'rgba(190,225,250,0.85)');
    ctx.strokeStyle = P.lampGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 34); ctx.lineTo(x + 19, y + 44); ctx.lineTo(x + 25, y + 46); ctx.lineTo(x + 22, y + 56);
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.fillRect(x + 15, y + 27, 14, 6);
    ctx.fillRect(x + 15, y + 57, 14, 6);
  } else {
    text(ctx, '?', x + w / 2, y + 46, 20, '#e08a7a', 'center', FONTS.display, 'bold');
  }
  text(ctx, 'SAFE', x + w / 2, y + h - 11, 10.5, P.parchmentDim, 'center', FONTS.display, 'bold');
}

export function drawPadlock(ctx, cx, cy, size, open) {
  ctx.save();
  ctx.translate(cx, cy);
  // Shackle.
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = size * 0.22;
  ctx.beginPath();
  if (open) {
    ctx.arc(size * 0.28, -size * 0.42, size * 0.52, Math.PI * 0.95, Math.PI * 2.05);
  } else {
    ctx.arc(0, -size * 0.42, size * 0.52, Math.PI, Math.PI * 2);
  }
  ctx.stroke();
  // Body.
  const grad = ctx.createLinearGradient(-size, 0, size, size);
  grad.addColorStop(0, P.brassBright);
  grad.addColorStop(0.55, P.brass);
  grad.addColorStop(1, P.brassDark);
  fillRR(ctx, -size, -size * 0.42, size * 2, size * 1.5, size * 0.22, grad);
  strokeRR(ctx, -size, -size * 0.42, size * 2, size * 1.5, size * 0.22, '#4a3410', 2.5);
  // Keyhole.
  ctx.fillStyle = '#241407';
  ctx.beginPath(); ctx.arc(0, size * 0.22, size * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-size * 0.11, size * 0.22, size * 0.22, size * 0.42);
  ctx.restore();
}

function drawChain(ctx, x1, y1, x2, y2, sag) {
  const steps = 16;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(i % 2 ? 0.7 : -0.7);
    ctx.strokeStyle = '#7d838c';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawDoor(ctx, state, t) {
  const x = 1002; const y = 84; const w = 216; const h = 492;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 10, 11, 0.45);
  // Stone arch frame.
  fillRR(ctx, x - 14, y - 14, w + 28, h + 20, 12, '#453b30');
  fillRR(ctx, x - 6, y - 6, w + 12, h + 10, 9, '#57493a');
  if (state.locks.door) {
    // Open: moonlit harbour beyond, door swung inward.
    const beyond = ctx.createLinearGradient(0, y, 0, y + h);
    beyond.addColorStop(0, '#1d3350');
    beyond.addColorStop(0.55, '#3a5a7d');
    beyond.addColorStop(1, '#7d94ad');
    ctx.fillStyle = beyond;
    ctx.fillRect(x, y, w, h);
    glow(ctx, x + w * 0.62, y + 96, 120, 'rgba(220,235,255,0.8)', 0.7);
    ctx.fillStyle = P.moon;
    ctx.beginPath(); ctx.arc(x + w * 0.62, y + 96, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(150,170,200,0.5)';
    ctx.beginPath(); ctx.arc(x + w * 0.62 - 9, y + 88, 6, 0, Math.PI * 2); ctx.fill();
    // Sea + path of light.
    ctx.fillStyle = '#16283e';
    ctx.fillRect(x, y + h - 150, w, 150);
    ctx.fillStyle = 'rgba(220,235,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h - 150);
    ctx.lineTo(x + w * 0.74, y + h - 150);
    ctx.lineTo(x + w * 0.95, y + h);
    ctx.lineTo(x + w * 0.28, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(230,242,255,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const gy = y + h - 128 + i * 20;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.44 + Math.sin(t * 2 + i) * 6, gy);
      ctx.lineTo(x + w * 0.8, gy);
      ctx.stroke();
    }
    // Light spilling into the room.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#cfe2f8';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - 60, 632); ctx.lineTo(x - 210, 632);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Swung door slab on the left hinge.
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(0.3, 0.05, 0, 1, 0, 0);
    woodPlanks(ctx, 0, 0, w, h, '#4a2f18', '#2e1c0f', 5, true);
    ctx.strokeStyle = P.iron;
    ctx.lineWidth = 10;
    [70, 240, 410].forEach((by) => {
      ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(w, by); ctx.stroke();
    });
    ctx.restore();
    plaque(ctx, x + w / 2, y + h + 26, 'III · ESCAPED ✓');
    return;
  }
  // Closed door: heavy planks, iron bands, studs.
  woodPlanks(ctx, x, y, w, h, '#54341a', '#33200f', 5, true);
  const shade = ctx.createLinearGradient(x, y, x + w, y);
  shade.addColorStop(0, 'rgba(0,0,0,0.35)');
  shade.addColorStop(0.4, 'rgba(255,220,160,0.06)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  [64, 228, 392].forEach((by) => {
    ctx.fillStyle = '#2e3138';
    ctx.fillRect(x, y + by, w, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(x, y + by, w, 3);
    ctx.fillStyle = '#8a8f96';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath(); ctx.arc(x + 22 + i * 36, y + by + 13, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  });
  // Compass rose carved at the top.
  drawCompassRose(ctx, x + w / 2, y + 40, 24);
  text(ctx, 'VAULT', x + w / 2, y + 118, 21, P.parchmentDim, 'center', FONTS.display, 'bold');
  // Chain across the middle (until wound clear).
  if (!state.chainWound) {
    drawChain(ctx, x + 6, y + 196, x + w - 6, y + 268, 26);
    drawChain(ctx, x + 6, y + 268, x + w - 6, y + 196, 26);
  } else {
    drawChain(ctx, x + w - 30, y + 150, x + w - 18, y + 300, 4);
    text(ctx, 'CHAIN CLEAR ✓', x + w / 2, y + 196, 14, '#a8d8a8', 'center', FONTS.display, 'bold');
  }
  // Padlock at the crossing.
  drawPadlock(ctx, x + w / 2, y + 252, 30, state.padlockOpen);
  if (state.padlockOpen) text(ctx, 'PADLOCK OPEN ✓', x + w / 2, y + 312, 13.5, '#a8d8a8', 'center', FONTS.display, 'bold');
  // Crank socket / fitted crank, lower right.
  const sx = x + w - 52; const sy = y + 356;
  ctx.fillStyle = '#1c1e22';
  ctx.beginPath(); ctx.arc(sx, sy, 24, 0, Math.PI * 2); ctx.fill();
  strokeRR(ctx, sx - 24, sy - 24, 48, 48, 24, P.brassDark, 3);
  if (state.crankFitted) {
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34, sy + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 34, sy + 26); ctx.lineTo(sx + 34, sy + 52); ctx.stroke();
    fillRR(ctx, sx + 26, sy + 44, 16, 30, 7, P.woodLight);
  } else {
    ctx.fillStyle = '#0c0d0f';
    ctx.fillRect(sx - 9, sy - 9, 18, 18);
    text(ctx, 'CRANK?', sx, sy + 40, 12, P.parchmentDim, 'center', FONTS.display, 'bold');
  }
  // Three symbol levers along the bottom.
  const symbols = ['moon', 'star', 'wave'];
  symbols.forEach((symbol, i) => {
    const lx = x + 44 + i * 64;
    const ly = y + 448;
    const pulled = state.leverProgress.includes(symbol);
    fillRR(ctx, lx - 24, ly - 34, 48, 68, 8, '#241a10');
    strokeRR(ctx, lx - 24, ly - 34, 48, 68, 8, pulled ? '#7db87d' : P.brassDark, 2.4);
    drawSymbol(ctx, symbol, lx, ly - 16, 11, pulled ? '#a8d8a8' : P.brassBright);
    // Lever arm: down when pulled.
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly + 22);
    ctx.lineTo(lx + (pulled ? 14 : -14), ly + (pulled ? 26 : -2));
    ctx.stroke();
    ctx.fillStyle = pulled ? '#7db87d' : P.red;
    ctx.beginPath();
    ctx.arc(lx + (pulled ? 15 : -15), ly + (pulled ? 27 : -3), 8, 0, Math.PI * 2);
    ctx.fill();
  });
  plaque(ctx, x + w / 2, y + h + 26, 'III · VAULT DOOR');
}

// ---- desk, drawer, globe, rug ---------------------------------------------

function drawDesk(ctx, state, t) {
  const x = 292; const y = 438; const w = 356; const h = 150;
  shadowEllipse(ctx, x + w / 2, y + h + 8, w / 2 + 14, 12, 0.45);
  // Legs + body.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 14, y + 44, 20, h - 44);
  ctx.fillRect(x + w - 34, y + 44, 20, h - 44);
  fillRR(ctx, x + 8, y + 40, w - 16, 84, 5, P.wood);
  // Side drawers (decorative) + the locked centre drawer.
  [[x + 22, 118], [x + w - 140, 118]].forEach(([dx, dw]) => {
    fillRR(ctx, dx, y + 52, dw, 60, 4, '#4a2f18');
    strokeRR(ctx, dx, y + 52, dw, 60, 4, P.woodDark, 2.5);
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(dx + dw / 2, y + 82, 6, 0, Math.PI * 2); ctx.fill();
  });
  const drx = 452; const dry = 492; const drw = 176; const drh = 78;
  if (state.locks.drawer) {
    fillRR(ctx, drx, dry, drw, drh, 4, '#33220f');
    strokeRR(ctx, drx, dry, drw, drh, 4, P.brassDark, 2.5);
    // Drawer pulled out toward the viewer.
    ctx.fillStyle = '#6b4525';
    ctx.beginPath();
    ctx.moveTo(drx - 6, dry + drh);
    ctx.lineTo(drx + drw + 6, dry + drh);
    ctx.lineTo(drx + drw + 26, dry + drh + 26);
    ctx.lineTo(drx - 26, dry + drh + 26);
    ctx.closePath(); ctx.fill();
    fillRR(ctx, drx - 6, dry + drh + 18, drw + 12, 16, 3, P.wood);
    text(ctx, 'EMPTY ✓', drx + drw / 2, dry + 40, 16, '#8a7a5c', 'center', FONTS.display, 'bold');
  } else {
    fillRR(ctx, drx, dry, drw, drh, 4, '#54341a');
    strokeRR(ctx, drx, dry, drw, drh, 4, P.brassDark, 3);
    // Three brass dials on the drawer front.
    state.dial.forEach((digit, i) => {
      const cx = drx + 38 + i * 50;
      const cy = dry + 34;
      const grad = ctx.createRadialGradient(cx - 6, cy - 8, 4, cx, cy, 24);
      grad.addColorStop(0, P.brassBright);
      grad.addColorStop(1, P.brassDark);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a10';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 10; k += 1) {
        const a = (k / 10) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(40,26,8,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
        ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
        ctx.stroke();
      }
      fillRR(ctx, cx - 13, cy - 15, 26, 30, 4, '#241407');
      text(ctx, String(digit), cx, cy + 1, 24, P.brassBright, 'center', FONTS.mono, 'bold');
    });
    text(ctx, 'I · DIAL LOCK', drx + drw / 2, dry + drh - 12, 13, P.brassBright, 'center', FONTS.display, 'bold');
  }
  // Desktop.
  fillRR(ctx, x - 8, y + 26, w + 16, 20, 4, '#6b4525');
  ctx.fillStyle = 'rgba(255,220,160,0.16)';
  ctx.fillRect(x - 8, y + 26, w + 16, 3);
  // Spread chart on the desk.
  ctx.save();
  ctx.translate(x + 196, y + 30);
  ctx.transform(1, 0, -0.18, 0.32, 0, 0);
  ctx.fillStyle = '#e8d5a8';
  ctx.fillRect(-86, -52, 172, 104);
  ctx.strokeStyle = 'rgba(90,120,150,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.moveTo(-86, -40 + i * 22); ctx.lineTo(86, -40 + i * 22); ctx.stroke();
  }
  drawCompassRose(ctx, -34, 0, 26);
  ctx.strokeStyle = P.red;
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-70, 36); ctx.quadraticCurveTo(0, -30, 66, 18); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // Torn chart corner (until taken) + compass.
  if (!state.chartTaken) {
    ctx.save();
    ctx.translate(x + 96, y + 34);
    ctx.rotate(-0.16);
    ctx.fillStyle = '#f0dfae';
    ctx.beginPath();
    ctx.moveTo(-30, -12); ctx.lineTo(28, -16); ctx.lineTo(34, 10); ctx.lineTo(8, 16); ctx.lineTo(-14, 8); ctx.lineTo(-32, 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(6, 0, 13, 8, 0, 0, Math.PI * 2); ctx.stroke();
    text(ctx, '28·06', 6, 1, 12, P.red, 'center', FONTS.mono, 'bold');
    ctx.restore();
  }
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(x + 316, y + 36, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.beginPath(); ctx.arc(x + 316, y + 36, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.red;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 316, y + 36); ctx.lineTo(x + 322, y + 29); ctx.stroke();
  // Books stack + inkwell + tea.
  [[x + 36, 0, '#7a3327'], [x + 42, -13, '#2e4a6b'], [x + 48, -25, '#3f6038']].forEach(([bx, dy, color], i) => {
    fillRR(ctx, bx, y + 14 + dy, 74 - i * 8, 13, 2, color);
    ctx.fillStyle = 'rgba(240,201,106,0.85)';
    ctx.fillRect(bx + 6, y + 14 + dy + 4, 30, 2.4);
  });
  ctx.fillStyle = '#1c2430';
  fillRR(ctx, x + 282, y + 14, 18, 14, 3, '#1c2430');
  // Desk lamp with green shade, warm pool of light.
  const lx = x + 128;
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, y + 28); ctx.quadraticCurveTo(lx + 4, y - 26, lx + 34, y - 38); ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.ellipse(lx, y + 30, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(lx + 44, y - 40);
  ctx.rotate(0.5);
  ctx.fillStyle = '#2e5d46';
  ctx.beginPath();
  ctx.moveTo(-30, 12); ctx.lineTo(30, 12); ctx.lineTo(16, -16); ctx.lineTo(-16, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath(); ctx.ellipse(0, 13, 28, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const flicker = 0.92 + Math.sin(t * 11.1) * 0.05;
  glow(ctx, lx + 58, y - 18, 190, 'rgba(255,184,92,0.6)', 0.55 * flicker);
  plaque(ctx, x + 92, y + h + 22, "CARTOGRAPHER'S DESK");
}

function drawGlobe(ctx) {
  const cx = 716; const cy = 478; const r = 56;
  shadowEllipse(ctx, cx, 592, 58, 10, 0.4);
  // Stand.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy + r - 4); ctx.lineTo(cx, 578); ctx.stroke();
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.ellipse(cx, 584, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 30, 584); ctx.quadraticCurveTo(cx, 560, cx + 30, 584); ctx.stroke();
  // Sphere.
  const grad = ctx.createRadialGradient(cx - 20, cy - 22, 8, cx, cy, r + 6);
  grad.addColorStop(0, '#cfe0d8');
  grad.addColorStop(0.55, '#7fa393');
  grad.addColorStop(1, '#3d5c50');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  // Continents.
  ctx.fillStyle = '#c9a86a';
  const blob = (bx, by, br, seed) => {
    const rnd = seeded(seed);
    ctx.beginPath();
    for (let i = 0; i <= 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const rad = br * (0.6 + rnd() * 0.6);
      const px = bx + Math.cos(a) * rad;
      const py = by + Math.sin(a) * rad * 0.8;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  };
  blob(cx - 24, cy - 18, 24, 5);
  blob(cx + 22, cy + 14, 20, 9);
  blob(cx + 30, cy - 28, 14, 13);
  blob(cx - 8, cy + 34, 13, 17);
  // Meridians + parallels.
  ctx.strokeStyle = 'rgba(40,60,55,0.45)';
  ctx.lineWidth = 1.6;
  [-0.66, -0.33, 0, 0.33, 0.66].forEach((k) => {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(k) * r + 2, r, 0, 0, Math.PI * 2); ctx.stroke();
  });
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((k) => {
    const ry = Math.sqrt(Math.max(0, 1 - k * k)) * r;
    ctx.beginPath(); ctx.ellipse(cx, cy + k * r, ry, ry * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.restore();
  // Brass meridian ring, tilted.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.41);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, r + 9, (r + 9) * 0.98, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawRug(ctx) {
  const cx = 640; const cy = 614;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.24);
  ctx.fillStyle = '#5d2430';
  ctx.beginPath(); ctx.arc(0, 0, 238, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 228, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 196, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6e2c3a';
  ctx.beginPath(); ctx.arc(0, 0, 196, 0, Math.PI * 2); ctx.fill();
  drawCompassRose(ctx, 0, 0, 150);
  ctx.restore();
}

// ---- whole room ------------------------------------------------------------

export function drawRoom(ctx, state, t, hoverId) {
  drawShell(ctx, t);
  drawRug(ctx);
  drawWindow(ctx, t);
  drawFireplace(ctx, t);
  drawBookshelf(ctx);
  drawChart(ctx);
  drawClock(ctx);
  drawPainting(ctx, state);
  drawSafe(ctx, state);
  drawFuseBox(ctx, state);
  drawDoor(ctx, state, t);
  drawGlobe(ctx);
  drawDesk(ctx, state, t);
  // Vignette to pull the eye to the middle of the room.
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 56, 1280, 576);
  // Hover highlight + name tag.
  if (hoverId) {
    const spot = HOTSPOTS.find((h) => h.id === hoverId);
    if (spot) {
      ctx.save();
      ctx.strokeStyle = 'rgba(240,201,106,0.95)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
}
