// The Cartographer's Vault — entry point and frame loop.
// Wires the pure puzzle state to the canvas renderer, the overlay
// panels, the inventory bar, synthesized audio and mouse/keyboard
// input. Scales the fixed 1280x720 stage to the window while keeping
// pointer coordinates in stage space.

import { VIEW } from './config.js';
import { createState, tick } from './state.js';
import { drawRoom } from './art.js';
import { drawHud, drawInventory, drawMessage, drawTooltip } from './inventory.js';
import {
  drawTitle, drawDialPanel, drawKeypadPanel, drawDoorPanel,
  drawJournal, drawEscape,
} from './panels.js';
import { handleClick, handleKey, hoverLabel } from './input.js';
import { ensureAudio, startAmbience, setMuted, isMuted, soundForEvent } from './audio.js';
import { stageShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const state = createState();
const shot = shotFromUrl();
const staged = shot ? stageShot(state, shot) : null;

let panelRegions = [];
let invRegions = [];
let mouse = { x: -100, y: -100 };
let hover = { id: null, label: null };
let lastTimestamp = null;
let startTime = performance.now();

const hooks = {
  toggleMute() {
    ensureAudio();
    setMuted(!isMuted());
    state.message = isMuted() ? 'Sound off.' : 'Sound on.';
    state.messageKind = 'info';
  },
};

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = stagePoint(event);
  hover = hoverLabel(state, panelRegions, invRegions, mouse.x, mouse.y);
  canvas.style.cursor = hover.id ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  startAmbience();
  const point = stagePoint(event);
  const eventName = handleClick(state, panelRegions, invRegions, point.x, point.y, hooks);
  if (eventName) soundForEvent(eventName);
  hover = hoverLabel(state, panelRegions, invRegions, point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  startAmbience();
  if ([' ', 'Backspace'].includes(event.key)) event.preventDefault();
  const eventName = handleKey(state, event.key, hooks);
  if (eventName) soundForEvent(eventName);
});

function fitStage() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();

function draw(now) {
  const t = staged ? staged.fixedTime : (now - startTime) / 1000;
  const hoverId = staged ? staged.hoverId : hover.id;

  drawRoom(ctx, state, t, state.panel || state.phase !== 'playing' ? null : hoverId);
  drawHud(ctx, state, isMuted());
  invRegions = drawInventory(ctx, state, hoverId);

  panelRegions = [];
  if (state.phase === 'title') {
    panelRegions = drawTitle(ctx, state, t, hoverId);
  } else if (state.phase === 'escaped') {
    panelRegions = drawEscape(ctx, state, t, hoverId);
  } else if (state.panel === 'dial') {
    panelRegions = drawDialPanel(ctx, state, hoverId);
  } else if (state.panel === 'keypad') {
    panelRegions = drawKeypadPanel(ctx, state, hoverId);
  } else if (state.panel === 'door') {
    panelRegions = drawDoorPanel(ctx, state, hoverId);
  } else if (state.panel === 'journal') {
    panelRegions = drawJournal(ctx, state, hoverId);
  }

  if (state.phase === 'playing') drawMessage(ctx, state);
  if (!staged && hover.label && !state.panel) drawTooltip(ctx, hover.label, mouse.x, mouse.y);
}

function frame(now) {
  if (lastTimestamp === null) lastTimestamp = now;
  const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!staged) tick(state, dt);
  draw(now);
  requestAnimationFrame(frame);
}

// Exposed for headless verification: the same state the player sees.
window.__vault = { state, shot };

requestAnimationFrame(frame);
