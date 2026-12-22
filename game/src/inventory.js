// HUD, inventory bar and item icons for The Cartographer's Vault.
// The top bar always shows title, timer, locks opened and the current
// objective; the bottom bar is the inventory the brief asks to see —
// five slots with drawn icons and names, plus journal / hint / mute.

import { PALETTE as P, FONTS, ITEMS, ITEM_ORDER, VIEW, HUD_H, INV_H } from './config.js';
import { locksOpened, objective, computeScore } from './state.js';
import { rr, fillRR, strokeRR, text, drawCompassRose, drawSymbol } from './art.js';

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ---- item icons, drawn not loaded ----------------------------------------

export function drawItemIcon(ctx, icon, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  if (icon === 'key') {
    ctx.strokeStyle = P.brassBright;
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(-s * 0.42, -s * 0.3, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.08);
    ctx.lineTo(s * 0.62, s * 0.62);
    ctx.stroke();
    ctx.lineWidth = s * 0.14;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, s * 0.34); ctx.lineTo(s * 0.62, s * 0.2);
    ctx.moveTo(s * 0.52, s * 0.52); ctx.lineTo(s * 0.8, s * 0.38);
    ctx.stroke();
  } else if (icon === 'fuse') {
    ctx.fillStyle = 'rgba(190,225,250,0.9)';
    fillRR(ctx, -s * 0.34, -s * 0.72, s * 0.68, s * 1.44, s * 0.3, 'rgba(190,225,250,0.9)');
    strokeRR(ctx, -s * 0.34, -s * 0.72, s * 0.68, s * 1.44, s * 0.3, '#9fc4de', 2);
    ctx.strokeStyle = P.lampGlow;
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.lineTo(-s * 0.16, -s * 0.05);
    ctx.lineTo(s * 0.16, s * 0.08);
    ctx.lineTo(0, s * 0.5);
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.fillRect(-s * 0.38, -s * 0.92, s * 0.76, s * 0.24);
    ctx.fillRect(-s * 0.38, s * 0.68, s * 0.76, s * 0.24);
  } else if (icon === 'crank') {
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = s * 0.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.55);
    ctx.lineTo(s * 0.25, -s * 0.55);
    ctx.lineTo(s * 0.25, s * 0.25);
    ctx.stroke();
    fillRR(ctx, s * 0.08, s * 0.18, s * 0.36, s * 0.78, s * 0.16, P.woodLight);
    strokeRR(ctx, s * 0.08, s * 0.18, s * 0.36, s * 0.78, s * 0.16, P.woodDark, 2);
    ctx.fillStyle = P.iron;
    ctx.fillRect(-s * 0.88, -s * 0.72, s * 0.34, s * 0.34);
  } else if (icon === 'lens') {
    const grad = ctx.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 0.95);
    grad.addColorStop(0, 'rgba(235,245,255,0.95)');
    grad.addColorStop(0.6, 'rgba(160,195,235,0.75)');
    grad.addColorStop(1, 'rgba(110,150,205,0.85)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.88, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, 'moon', 0, 0, s * 0.42, '#3a5a7d');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  } else if (icon === 'chart') {
    ctx.save();
    ctx.rotate(-0.1);
    ctx.fillStyle = '#ecd9ab';
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, -s * 0.62);
    ctx.lineTo(s * 0.7, -s * 0.78);
    ctx.lineTo(s * 0.88, s * 0.4);
    ctx.lineTo(s * 0.2, s * 0.78);
    ctx.lineTo(-s * 0.4, s * 0.45);
    ctx.lineTo(-s * 0.88, s * 0.66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    drawCompassRose(ctx, -s * 0.3, -s * 0.1, s * 0.34);
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(s * 0.38, s * 0.28, s * 0.34, s * 0.24, -0.1, 0, Math.PI * 2); ctx.stroke();
    text(ctx, '28·06', s * 0.38, s * 0.29, s * 0.42, P.red, 'center', FONTS.mono, 'bold');
  }
  ctx.restore();
}

// ---- top HUD ---------------------------------------------------------------

export function drawHud(ctx, state, muted) {
  const grad = ctx.createLinearGradient(0, 0, 0, HUD_H);
  grad.addColorStop(0, '#2e2013');
  grad.addColorStop(1, '#1d130a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, HUD_H);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(0, HUD_H - 3, VIEW.width, 3);

  text(ctx, "THE CARTOGRAPHER'S VAULT", 22, HUD_H / 2, 21, P.brassBright, 'left', FONTS.display, 'bold');

  // Objective, centre.
  fillRR(ctx, 408, 9, 464, HUD_H - 18, 8, 'rgba(0,0,0,0.4)');
  strokeRR(ctx, 408, 9, 464, HUD_H - 18, 8, 'rgba(201,151,63,0.55)', 1.4);
  text(ctx, `◎ ${objective(state)}`, 640, HUD_H / 2 + 1, 17.5, P.cream, 'center', FONTS.display, 'bold');

  // Timer, locks, score.
  text(ctx, `⏱ ${formatTime(state.elapsed)}`, 916, HUD_H / 2, 19, P.cream, 'left', FONTS.mono, 'bold');
  const opened = locksOpened(state);
  for (let i = 0; i < 3; i += 1) {
    const cx = 1024 + i * 34;
    const cy = HUD_H / 2;
    ctx.strokeStyle = i < opened ? '#7db87d' : P.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (i < opened) ctx.arc(cx + 5, cy - 4, 8, Math.PI * 0.9, Math.PI * 2.05);
    else ctx.arc(cx, cy - 4, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
    fillRR(ctx, cx - 11, cy - 4, 22, 17, 3, i < opened ? '#4d7c4f' : P.brassDark);
    text(ctx, i < opened ? '✓' : '🔒'.slice(0, 0) || '•', cx, cy + 5, 12, '#fff2d8', 'center', FONTS.display, 'bold');
  }
  text(ctx, `${opened}/3 LOCKS`, 1136, HUD_H / 2 - 9, 13, P.parchmentDim, 'left', FONTS.display, 'bold');
  text(ctx, `SCORE ${state.finalScore ?? computeScore(state)}`, 1136, HUD_H / 2 + 12, 13, P.parchmentDim, 'left', FONTS.display, 'bold');
  void muted;
}

// ---- bottom inventory bar --------------------------------------------------

export function drawInventory(ctx, state, hoverId) {
  const y0 = VIEW.height - INV_H;
  const grad = ctx.createLinearGradient(0, y0, 0, VIEW.height);
  grad.addColorStop(0, '#241809');
  grad.addColorStop(1, '#170f06');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y0, VIEW.width, INV_H);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(0, y0, VIEW.width, 3);

  text(ctx, 'INVENTORY', 22, y0 + 20, 14, P.brassBright, 'left', FONTS.display, 'bold');
  text(ctx, state.selected ? `Using: ${ITEMS[state.selected].name} — click a target` : 'Click an item, then its target',
    22, y0 + 46, 13.5, P.parchmentDim, 'left');
  text(ctx, `Clues found: ${state.clues.length}/8`, 22, y0 + 68, 13, P.parchmentDim, 'left');

  const regions = [];
  const slotW = 118;
  const slotH = INV_H - 16;
  const startX = 268;
  ITEM_ORDER.forEach((itemId, i) => {
    const x = startX + i * (slotW + 10);
    const y = y0 + 8;
    const owned = state.inventory.includes(itemId);
    const selected = state.selected === itemId;
    const hovered = hoverId === `item:${itemId}`;
    fillRR(ctx, x, y, slotW, slotH, 9, selected ? '#4a3418' : owned ? '#2e2013' : 'rgba(0,0,0,0.35)');
    strokeRR(ctx, x, y, slotW, slotH, 9,
      selected ? P.brassBright : hovered && owned ? P.brass : owned ? 'rgba(201,151,63,0.6)' : 'rgba(120,100,70,0.35)',
      selected ? 3 : 1.8);
    if (owned) {
      drawItemIcon(ctx, ITEMS[itemId].icon, x + slotW / 2, y + 30, 21);
      text(ctx, ITEMS[itemId].name.toUpperCase(), x + slotW / 2, y + slotH - 12, 13,
        selected ? P.brassBright : P.cream, 'center', FONTS.display, 'bold');
    } else {
      text(ctx, '?', x + slotW / 2, y + 30, 26, 'rgba(200,180,140,0.35)', 'center', FONTS.display, 'bold');
      text(ctx, 'NOT FOUND', x + slotW / 2, y + slotH - 12, 11.5, 'rgba(200,180,140,0.4)', 'center', FONTS.display, 'bold');
    }
    regions.push({ id: `item:${itemId}`, x, y, w: slotW, h: slotH });
  });

  // Buttons on the right: journal, hint, mute, restart.
  const buttons = [
    { id: 'btn:journal', label: '📖 JOURNAL (J)' },
    { id: 'btn:hint', label: '💡 HINT (H)' },
    { id: 'btn:mute', label: '🔊 SOUND (M)' },
    { id: 'btn:restart', label: '↺ RESTART (R)' },
  ];
  buttons.forEach((btn, i) => {
    const bw = 150;
    const bx = VIEW.width - 14 - (i % 2) * (bw + 8) - bw;
    const by = y0 + 9 + Math.floor(i / 2) * 37;
    const hovered = hoverId === btn.id;
    fillRR(ctx, bx, by, bw, 32, 7, hovered ? '#4a3418' : '#2e2013');
    strokeRR(ctx, bx, by, bw, 32, 7, hovered ? P.brassBright : 'rgba(201,151,63,0.6)', 1.6);
    text(ctx, btn.label, bx + bw / 2, by + 17, 14, P.cream, 'center', FONTS.display, 'bold');
    regions.push({ id: btn.id, x: bx, y: by, w: bw, h: 32 });
  });
  return regions;
}

// ---- message strip + hover tooltip -----------------------------------------

export function drawMessage(ctx, state) {
  if (!state.message) return;
  const y = VIEW.height - INV_H - 44;
  ctx.font = `16.5px ${FONTS.display}`;
  const w = Math.min(1120, ctx.measureText(state.message).width + 44);
  const x = (VIEW.width - w) / 2;
  fillRR(ctx, x, y, w, 36, 9, 'rgba(18,11,5,0.88)');
  const edge = state.messageKind === 'good' ? '#7db87d'
    : state.messageKind === 'bad' ? '#d8735f' : P.brass;
  strokeRR(ctx, x, y, w, 36, 9, edge, 1.8);
  text(ctx, state.message, VIEW.width / 2, y + 19, 16.5,
    state.messageKind === 'bad' ? '#f2c4b8' : P.cream);
}

export function drawTooltip(ctx, label, mx, my) {
  if (!label) return;
  ctx.font = `bold 15px ${FONTS.display}`;
  const w = ctx.measureText(label).width + 26;
  const x = Math.max(8, Math.min(VIEW.width - w - 8, mx + 16));
  const y = Math.max(HUD_H + 6, my - 40);
  fillRR(ctx, x, y, w, 30, 7, 'rgba(18,11,5,0.92)');
  strokeRR(ctx, x, y, w, 30, 7, P.brassBright, 1.6);
  text(ctx, label, x + w / 2, y + 16, 15, P.brassBright, 'center', FONTS.display, 'bold');
  void rr;
}
