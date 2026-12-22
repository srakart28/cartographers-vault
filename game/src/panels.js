// Overlay panels for The Cartographer's Vault: title screen, the drawer
// dial (Lock I), the safe keypad (Lock II), the vault door mechanism
// (Lock III), the clue journal and the escape ending. Each panel draws
// over the dimmed room and returns its clickable regions.

import { PALETTE as P, FONTS, VIEW, CLUES, STORY, gradeFor } from './config.js';
import { doorSummary, computeScore } from './state.js';
import {
  fillRR, strokeRR, text, glow, drawCompassRose, drawSymbol,
  drawKeypadGrid, drawPadlock,
} from './art.js';
import { drawItemIcon, formatTime } from './inventory.js';

function dimRoom(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(8,5,3,${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function panelBox(ctx, x, y, w, h, title, subtitle) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#3a2817');
  grad.addColorStop(1, '#241708');
  fillRR(ctx, x, y, w, h, 16, grad);
  ctx.restore();
  strokeRR(ctx, x, y, w, h, 16, P.brass, 3);
  strokeRR(ctx, x + 7, y + 7, w - 14, h - 14, 12, 'rgba(201,151,63,0.4)', 1.4);
  text(ctx, title, x + w / 2, y + 40, 30, P.brassBright, 'center', FONTS.display, 'bold');
  if (subtitle) text(ctx, subtitle, x + w / 2, y + 70, 16, P.parchmentDim);
  // Corner rivets.
  ctx.fillStyle = P.brass;
  [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 5, 0, Math.PI * 2); ctx.fill();
  });
}

function button(ctx, regions, id, x, y, w, h, label, opts = {}) {
  const hovered = opts.hoverId === id;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, hovered ? '#7a5a28' : '#5a3f1c');
  grad.addColorStop(1, hovered ? '#5a3f1c' : '#3e2a12');
  fillRR(ctx, x, y, w, h, 9, grad);
  strokeRR(ctx, x, y, w, h, 9, hovered ? P.brassBright : P.brass, hovered ? 2.6 : 1.8);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 18, P.cream, 'center', FONTS.display, 'bold');
  regions.push({ id, x, y, w, h });
}

function closeButton(ctx, regions, x, y, hoverId) {
  button(ctx, regions, 'panel:close', x, y, 44, 38, '✕', { hoverId, size: 19 });
}

function clueNote(ctx, x, y, w, title, body) {
  fillRR(ctx, x, y, w, 92, 8, '#e8d5a8');
  strokeRR(ctx, x, y, w, 92, 8, '#8a6a3a', 2);
  ctx.fillStyle = P.red;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 2, 7, 0, Math.PI * 2); ctx.fill();
  text(ctx, title, x + w / 2, y + 24, 15.5, '#4a3418', 'center', FONTS.display, 'bold');
  wrapText(ctx, body, x + w / 2, y + 46, w - 28, 15, '#4a3418', 19);
}

export function wrapText(ctx, str, cx, y, maxWidth, size, color, lineHeight) {
  ctx.font = `${size}px ${FONTS.display}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  });
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, cx, y + i * lineHeight, size, color));
  return lines.length;
}

// ---- title screen ----------------------------------------------------------

export function drawTitle(ctx, state, t, hoverId) {
  dimRoom(ctx, 0.42);
  const w = 760; const h = 540;
  const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2 - 6;
  panelBox(ctx, x, y, w, h, '', '');
  drawCompassRose(ctx, VIEW.width / 2, y + 92, 52);
  glow(ctx, VIEW.width / 2, y + 92, 130, 'rgba(255,200,110,0.5)', 0.35 + Math.sin(t * 2) * 0.05);
  text(ctx, STORY.title.toUpperCase(), VIEW.width / 2, y + 182, 44, P.brassBright, 'center', FONTS.display, 'bold');
  text(ctx, STORY.subtitle, VIEW.width / 2, y + 216, 19, P.parchmentDim);
  STORY.intro.forEach((line, i) => {
    text(ctx, line, VIEW.width / 2, y + 254 + i * 24, 17.5, P.cream);
  });
  // The three locks, promised up front.
  const locks = [
    ['I', 'DRAWER DIAL', 'a stopped clock'],
    ['II', 'SAFE KEYPAD', 'a circled chart'],
    ['III', 'VAULT DOOR', 'moon · star · wave'],
  ];
  locks.forEach(([numeral, name, hint], i) => {
    const cx = VIEW.width / 2 - 220 + i * 220;
    fillRR(ctx, cx - 96, y + 362, 192, 74, 10, 'rgba(0,0,0,0.35)');
    strokeRR(ctx, cx - 96, y + 362, 192, 74, 10, 'rgba(201,151,63,0.6)', 1.6);
    text(ctx, `LOCK ${numeral}`, cx, y + 384, 14, P.brassBright, 'center', FONTS.display, 'bold');
    text(ctx, name, cx, y + 406, 17, P.cream, 'center', FONTS.display, 'bold');
    text(ctx, hint, cx, y + 426, 13.5, P.parchmentDim);
  });
  const regions = [];
  button(ctx, regions, 'title:start', VIEW.width / 2 - 150, y + 458, 300, 56, '▶  ENTER THE STUDY', { hoverId, size: 21 });
  text(ctx, 'Mouse + keyboard · J journal · H hint · M mute · R restart', VIEW.width / 2, y + h - 18, 13.5, P.parchmentDim);
  void state;
  return regions;
}

// ---- Lock I: drawer dial panel ---------------------------------------------

export function drawDialPanel(ctx, state, hoverId) {
  dimRoom(ctx);
  const w = 720; const h = 470;
  const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2 - 24;
  panelBox(ctx, x, y, w, h, 'LOCK I — THE DESK DRAWER', 'Three brass dials. Time is the first key.');
  const regions = [];
  closeButton(ctx, regions, x + w - 62, y + 18, hoverId);

  // Drawer front illustration.
  fillRR(ctx, x + 60, y + 104, w - 120, 190, 10, '#54341a');
  strokeRR(ctx, x + 60, y + 104, w - 120, 190, 10, P.brassDark, 3);
  state.dial.forEach((digit, i) => {
    const cx = x + w / 2 - 170 + i * 170;
    const cy = y + 199;
    const grad = ctx.createRadialGradient(cx - 14, cy - 18, 8, cx, cy, 72);
    grad.addColorStop(0, P.brassBright);
    grad.addColorStop(0.7, P.brass);
    grad.addColorStop(1, P.brassDark);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a10';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 10; k += 1) {
      const a = ((k - digit) / 10) * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(a) * 52;
      const ny = cy + Math.sin(a) * 52;
      text(ctx, String(k), nx, ny, 17, k === digit ? '#fff6da' : 'rgba(40,26,8,0.75)',
        'center', FONTS.mono, 'bold');
    }
    // Pointer at top + digit window.
    ctx.fillStyle = P.red;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 84); ctx.lineTo(cx + 10, cy - 84); ctx.lineTo(cx, cy - 66);
    ctx.closePath(); ctx.fill();
    fillRR(ctx, cx - 26, cy - 32, 52, 64, 7, '#241407');
    strokeRR(ctx, cx - 26, cy - 32, 52, 64, 7, P.brassBright, 2);
    text(ctx, String(digit), cx, cy + 2, 46, P.brassBright, 'center', FONTS.mono, 'bold');
    // +/- buttons.
    button(ctx, regions, `dial:${i}:+1`, cx - 56, cy + 82, 52, 42, '▲', { hoverId, size: 18 });
    button(ctx, regions, `dial:${i}:-1`, cx + 4, cy + 82, 52, 42, '▼', { hoverId, size: 18 });
    regions.push({ id: `dial:${i}:+1`, x: cx - 68, y: cy - 68, w: 136, h: 136 });
  });

  text(ctx, `Combination:  ${state.dial.join(' — ')}`, x + w / 2, y + 352, 20, P.cream, 'center', FONTS.mono, 'bold');
  if (state.clues.includes('clock')) {
    clueNote(ctx, x + 40, y + 372, 300, 'Journal — the stopped clock',
      'The grandfather clock stopped at 7:42, set by hand on purpose.');
  } else {
    clueNote(ctx, x + 40, y + 372, 300, 'No clue yet',
      'Something in this room is stopped, and not shy about its numbers.');
  }
  button(ctx, regions, 'dial:try', x + w - 320, y + 388, 280, 58, 'TRY THE DRAWER', { hoverId, size: 20 });
  text(ctx, 'Click a dial or use ▲ ▼ · Esc closes', x + w / 2, y + h - 16, 13, P.parchmentDim);
  return regions;
}

// ---- Lock II: safe keypad panel --------------------------------------------

export function drawKeypadPanel(ctx, state, hoverId) {
  dimRoom(ctx);
  const w = 760; const h = 500;
  const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2 - 24;
  panelBox(ctx, x, y, w, h, 'LOCK II — THE WALL SAFE', 'Four digits: where the meridian crosses the parallel.');
  const regions = [];
  closeButton(ctx, regions, x + w - 62, y + 18, hoverId);

  // Safe body, left.
  const sx = x + 56; const sy = y + 104; const sw = 300; const sh = 330;
  const body = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  body.addColorStop(0, '#4a4f57');
  body.addColorStop(0.5, P.iron);
  body.addColorStop(1, '#2b2e33');
  fillRR(ctx, sx, sy, sw, sh, 14, body);
  strokeRR(ctx, sx, sy, sw, sh, 14, '#17191c', 3.5);
  ctx.fillStyle = P.ironLight;
  [[16, 16], [sw - 16, 16], [16, sh - 16], [sw - 16, sh - 16]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(sx + dx, sy + dy, 5.5, 0, Math.PI * 2); ctx.fill();
  });
  text(ctx, 'MARLOW & SONS · No. 28', sx + sw / 2, sy + 30, 16, '#c8ccd2', 'center', FONTS.display, 'bold');
  const lit = state.fuseInserted;
  fillRR(ctx, sx + 44, sy + 50, sw - 88, 52, 8, lit ? '#2a1c08' : '#101214');
  strokeRR(ctx, sx + 44, sy + 50, sw - 88, 52, 8, lit ? P.brass : '#3c4046', 2.2);
  if (lit) glow(ctx, sx + sw / 2, sy + 76, 90, 'rgba(255,184,92,0.5)', 0.4);
  const shown = lit ? state.keypadEntry.padEnd(4, '·').split('').join('  ') : '—  —  —  —';
  text(ctx, shown, sx + sw / 2, sy + 77, 34, lit ? P.lampGlow : '#565b62', 'center', FONTS.mono, 'bold');
  if (!lit) text(ctx, '⚠ NO POWER — FIND A FUSE', sx + sw / 2, sy + 122, 16, '#e08a7a', 'center', FONTS.display, 'bold');
  else text(ctx, 'KEYPAD AWAKE', sx + sw / 2, sy + 122, 14, '#a8d8a8', 'center', FONTS.display, 'bold');
  const keyRegions = drawKeypadGrid(ctx, sx + 52, sy + 138, sw - 104, 172, { lit });
  regions.push(...keyRegions);

  // Right column: clue note + what waits inside.
  const rx = x + 396;
  if (state.clues.includes('chartNumbers')) {
    clueNote(ctx, rx, y + 104, 308, 'Journal — circled numbers',
      'On the great chart, ringed in red: MERIDIAN 28 · PARALLEL 06.');
  } else if (state.clues.includes('tornChart')) {
    clueNote(ctx, rx, y + 104, 308, 'Journal — torn chart',
      '"…the safe remembers where the meridian crosses the parallel."');
  } else {
    clueNote(ctx, rx, y + 104, 308, 'No clue yet',
      'Four digits are written large somewhere in this room.');
  }
  text(ctx, 'Type digits on the keypad', rx + 154, y + 232, 16.5, P.cream);
  text(ctx, 'or on your keyboard.', rx + 154, y + 256, 16.5, P.cream);
  text(ctx, 'The fourth digit tries the lock.', rx + 154, y + 288, 15, P.parchmentDim);
  fillRR(ctx, rx, y + 316, 308, 76, 9, 'rgba(0,0,0,0.35)');
  strokeRR(ctx, rx, y + 316, 308, 76, 9, 'rgba(201,151,63,0.5)', 1.5);
  text(ctx, 'INSIDE, IF MARLOW IS KIND:', rx + 154, y + 338, 13.5, P.brassBright, 'center', FONTS.display, 'bold');
  drawItemIcon(ctx, 'crank', rx + 96, y + 360, 16);
  text(ctx, 'Crank', rx + 96, y + 382, 13, P.cream);
  drawItemIcon(ctx, 'lens', rx + 212, y + 360, 16);
  text(ctx, 'Moon Lens', rx + 212, y + 382, 13, P.cream);
  button(ctx, regions, 'panel:close', rx + 54, y + 410, 200, 48, 'STEP BACK', { hoverId, size: 17 });
  return regions;
}

// ---- Lock III: vault door panel --------------------------------------------

export function drawDoorPanel(ctx, state, hoverId) {
  dimRoom(ctx);
  const w = 800; const h = 510;
  const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2 - 24;
  panelBox(ctx, x, y, w, h, 'LOCK III — THE VAULT DOOR', 'Padlock, chain and three symbol levers.');
  const regions = [];
  closeButton(ctx, regions, x + w - 62, y + 18, hoverId);

  // Door slab, left.
  const dx = x + 52; const dy = y + 100; const dw = 300; const dh = 356;
  fillRR(ctx, dx - 8, dy - 8, dw + 16, dh + 16, 10, '#57493a');
  ctx.fillStyle = '#54341a';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath(); ctx.moveTo(dx + (dw / 5) * i, dy); ctx.lineTo(dx + (dw / 5) * i, dy + dh); ctx.stroke();
  }
  [52, 168, 284].forEach((by) => {
    ctx.fillStyle = '#2e3138';
    ctx.fillRect(dx, dy + by, dw, 24);
    ctx.fillStyle = '#8a8f96';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath(); ctx.arc(dx + 28 + i * 50, dy + by + 12, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  });
  drawCompassRose(ctx, dx + dw / 2, dy + 34, 22);
  if (!state.chainWound) {
    ctx.strokeStyle = '#7d838c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(dx + 8, dy + 120); ctx.quadraticCurveTo(dx + dw / 2, dy + 168, dx + dw - 8, dy + 120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx + 8, dy + 168); ctx.quadraticCurveTo(dx + dw / 2, dy + 120, dx + dw - 8, dy + 168); ctx.stroke();
  }
  drawPadlock(ctx, dx + dw / 2, dy + 150, 34, state.padlockOpen);
  // Levers on the slab.
  ['moon', 'star', 'wave'].forEach((symbol, i) => {
    const lx = dx + 58 + i * 92;
    const ly = dy + 262;
    const pulled = state.leverProgress.includes(symbol);
    fillRR(ctx, lx - 34, ly - 46, 68, 92, 9, '#241a10');
    strokeRR(ctx, lx - 34, ly - 46, 68, 92, 9, pulled ? '#7db87d' : P.brassDark, 2.6);
    drawSymbol(ctx, symbol, lx, ly - 22, 15, pulled ? '#a8d8a8' : P.brassBright);
    text(ctx, symbol.toUpperCase(), lx, ly + 2, 12.5, P.parchmentDim, 'center', FONTS.display, 'bold');
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly + 34);
    ctx.lineTo(lx + (pulled ? 18 : -18), ly + (pulled ? 38 : 12));
    ctx.stroke();
    ctx.fillStyle = pulled ? '#7db87d' : P.red;
    ctx.beginPath(); ctx.arc(lx + (pulled ? 19 : -19), ly + (pulled ? 39 : 11), 10, 0, Math.PI * 2); ctx.fill();
    regions.push({ id: `lever:${symbol}`, x: lx - 34, y: ly - 46, w: 68, h: 92 });
  });

  // Right column: checklist + actions.
  const rx = x + 396;
  const steps = [
    [state.padlockOpen, 'Unlock the brass padlock (brass key)'],
    [state.crankFitted, 'Fit the crank handle'],
    [state.chainWound, 'Wind the chain clear'],
    [state.leverProgress.length === 3, `Pull levers in order ${state.leverProgress.length ? `(${state.leverProgress.join(' → ')})` : ''}`],
  ];
  steps.forEach(([done, label], i) => {
    const sy = y + 122 + i * 40;
    fillRR(ctx, rx, sy - 17, 352, 34, 7, done ? 'rgba(77,124,79,0.3)' : 'rgba(0,0,0,0.32)');
    strokeRR(ctx, rx, sy - 17, 352, 34, 7, done ? '#7db87d' : 'rgba(201,151,63,0.45)', 1.5);
    text(ctx, done ? '✓' : `${i + 1}`, rx + 22, sy, 17, done ? '#a8d8a8' : P.brassBright, 'center', FONTS.display, 'bold');
    text(ctx, label, rx + 44, sy, 15.5, done ? '#cfe6cf' : P.cream, 'left');
  });
  if (state.clues.includes('lensWriting')) {
    clueNote(ctx, rx, y + 292, 352, 'Journal — writing in moonlight',
      '"First the MOON wakes, then the STAR answers, last the WAVE lets go."');
  } else {
    clueNote(ctx, rx, y + 292, 352, 'The levers keep their secret',
      'Moon, star, wave — but in what order? The painting knows, in the right light.');
  }
  const bw = 168;
  button(ctx, regions, 'door:key', rx, y + 400, bw, 50, '🗝 USE KEY', { hoverId, size: 16 });
  button(ctx, regions, 'door:crank', rx + bw + 16, y + 400, bw, 50, '⚙ FIT CRANK', { hoverId, size: 16 });
  button(ctx, regions, 'door:wind', rx, y + 458, bw, 44, '⟳ WIND CHAIN', { hoverId, size: 15 });
  button(ctx, regions, 'panel:close', rx + bw + 16, y + 458, bw, 44, 'STEP BACK', { hoverId, size: 15 });
  text(ctx, doorSummary(state), x + w / 2, y + h - 14, 13, P.parchmentDim);
  return regions;
}

// ---- journal ----------------------------------------------------------------

export function drawJournal(ctx, state, hoverId) {
  dimRoom(ctx);
  const w = 720; const h = 520;
  const x = (VIEW.width - w) / 2; const y = (VIEW.height - h) / 2 - 20;
  panelBox(ctx, x, y, w, h, '📖 CLUE JOURNAL', `${state.clues.length} of 8 clues noticed — everything is in plain sight.`);
  const regions = [];
  closeButton(ctx, regions, x + w - 62, y + 18, hoverId);
  // Parchment page.
  fillRR(ctx, x + 44, y + 96, w - 88, h - 140, 8, '#e8d5a8');
  strokeRR(ctx, x + 44, y + 96, w - 88, h - 140, 8, '#8a6a3a', 2);
  if (state.clues.length === 0) {
    text(ctx, 'Nothing written yet. Click the clock, the chart,', x + w / 2, y + 200, 18, '#4a3418');
    text(ctx, 'the painting — Marlow hid everything in plain sight.', x + w / 2, y + 228, 18, '#4a3418');
  }
  let cy = y + 130;
  state.clues.forEach((clueId) => {
    const clue = CLUES[clueId];
    text(ctx, `✦ ${clue.title}`, x + 76, cy, 17.5, '#4a3418', 'left', FONTS.display, 'bold');
    cy += 24;
    const lines = wrapTextLeft(ctx, clue.text, x + 76, cy, w - 152, 15.5, '#5a4226', 20);
    cy += lines * 20 + 14;
  });
  text(ctx, 'Esc or J closes the journal', x + w / 2, y + h - 22, 13.5, P.parchmentDim);
  return regions;
}

function wrapTextLeft(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.font = `${size}px ${FONTS.display}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  });
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, 'left'));
  return lines.length;
}

// ---- escape ending ------------------------------------------------------------

export function drawEscape(ctx, state, t, hoverId) {
  // The room stays visible: door open, moonlight in. Panel low-centre.
  const w = 680; const h = 436;
  const x = 120; const y = 132;
  panelBox(ctx, x, y, w, h, '', '');
  drawCompassRose(ctx, x + w / 2, y + 66, 40);
  glow(ctx, x + w / 2, y + 66, 110, 'rgba(255,220,150,0.55)', 0.4 + Math.sin(t * 2.2) * 0.06);
  text(ctx, 'YOU ESCAPED!', x + w / 2, y + 138, 46, P.brassBright, 'center', FONTS.display, 'bold');
  text(ctx, 'Moon, star, wave — the vault door swings wide on the harbour night.', x + w / 2, y + 172, 16.5, P.cream);
  const score = state.finalScore ?? computeScore(state);
  const { grade, title } = gradeFor(score);
  const stats = [
    ['TIME', formatTime(state.escapedAt ?? state.elapsed)],
    ['HINTS', String(state.hintsUsed)],
    ['MISTAKES', String(state.mistakes)],
    ['CLUES', `${state.clues.length}/8`],
  ];
  stats.forEach(([label, value], i) => {
    const cx = x + 110 + i * 154;
    fillRR(ctx, cx - 66, y + 196, 132, 70, 9, 'rgba(0,0,0,0.35)');
    strokeRR(ctx, cx - 66, y + 196, 132, 70, 9, 'rgba(201,151,63,0.6)', 1.6);
    text(ctx, label, cx, y + 216, 13, P.parchmentDim, 'center', FONTS.display, 'bold');
    text(ctx, value, cx, y + 244, 26, P.cream, 'center', FONTS.mono, 'bold');
  });
  text(ctx, `SCORE  ${score}`, x + w / 2 - 90, y + 306, 32, P.brassBright, 'center', FONTS.display, 'bold');
  // Grade seal.
  const gx = x + w / 2 + 118; const gy = y + 306;
  ctx.fillStyle = P.red;
  ctx.beginPath(); ctx.arc(gx, gy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a2a20';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gx, gy, 34, 0, Math.PI * 2); ctx.stroke();
  text(ctx, grade, gx, gy + 2, 36, '#ffe9d8', 'center', FONTS.display, 'bold');
  text(ctx, title, gx, gy + 52, 14, P.parchmentDim);
  const regions = [];
  button(ctx, regions, 'escape:again', x + w / 2 - 170, y + 368, 340, 52, '↺  PLAY AGAIN', { hoverId, size: 20 });
  return regions;
}
