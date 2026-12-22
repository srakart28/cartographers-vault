// Input routing for The Cartographer's Vault.
// Clicks are resolved against regions registered by the last draw:
// panels first (they sit on top), then inventory buttons, then the
// room hotspots. Keyboard mirrors the same actions: digits feed the
// keypad, J/H/M/R/Esc drive journal, hint, mute, restart, close.

import { HOTSPOTS } from './config.js';
import {
  examine, useItemOn, selectItem, turnDial, tryDrawer, keypadPress,
  useBrassKeyOnDoor, fitCrank, windChain, pullLever, takeHint,
  startGame, restart,
} from './state.js';

export function regionAt(regions, mx, my) {
  for (let i = regions.length - 1; i >= 0; i -= 1) {
    const r = regions[i];
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return r;
  }
  return null;
}

export function hotspotAt(mx, my) {
  // Later hotspots win ties (drawer sits inside desk, fuse box by door).
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}

export function hoverLabel(state, panelRegions, invRegions, mx, my) {
  const panelHit = regionAt(panelRegions, mx, my);
  if (panelHit) return { id: panelHit.id, label: null };
  const invHit = regionAt(invRegions, mx, my);
  if (invHit) return { id: invHit.id, label: null };
  if (state.phase === 'playing' && !state.panel) {
    const spot = hotspotAt(mx, my);
    if (spot) {
      const using = state.selected ? ' — use selected item here' : '';
      return { id: spot.id, label: spot.name + using };
    }
  }
  return { id: null, label: null };
}

// Handle one click. Returns the state event (for sound) or null.
export function handleClick(state, panelRegions, invRegions, mx, my, hooks) {
  const panelHit = regionAt(panelRegions, mx, my);
  if (panelHit) return handleRegion(state, panelHit.id, hooks);

  const invHit = regionAt(invRegions, mx, my);
  if (invHit) return handleRegion(state, invHit.id, hooks);

  if (state.phase !== 'playing' || state.panel) return null;
  const spot = hotspotAt(mx, my);
  if (!spot) return null;
  if (state.selected) {
    const result = useItemOn(state, state.selected, spot.id);
    // Some uses are really examinations (lens on painting handles itself);
    // if the item did nothing, fall through to examining the spot.
    if (result.event || result.message.includes('does nothing') === false) return result.event;
    return examine(state, spot.id).event;
  }
  return examine(state, spot.id).event;
}

function handleRegion(state, id, hooks) {
  if (id === 'title:start') return startGame(state).event;
  if (id === 'escape:again') return restart(state).event;
  if (id === 'panel:close') {
    state.panel = null;
    return 'click';
  }
  if (id.startsWith('item:')) {
    return selectItem(state, id.slice(5)).event;
  }
  if (id === 'btn:journal') {
    state.panel = state.panel === 'journal' ? null : 'journal';
    return 'click';
  }
  if (id === 'btn:hint') return takeHint(state).event;
  if (id === 'btn:mute') {
    hooks.toggleMute();
    return null;
  }
  if (id === 'btn:restart') return restart(state).event;
  if (id === 'dial:try') return tryDrawer(state).event;
  if (id.startsWith('dial:')) {
    const [, index, delta] = id.split(':');
    return turnDial(state, Number(index), Number(delta)).event;
  }
  if (id.startsWith('key:')) return keypadPress(state, id.slice(4)).event;
  if (id === 'door:key') return useBrassKeyOnDoor(state).event;
  if (id === 'door:crank') return fitCrank(state).event;
  if (id === 'door:wind') return windChain(state).event;
  if (id.startsWith('lever:')) return pullLever(state, id.slice(6)).event;
  return null;
}

// Keyboard. Returns an event for sound, or null.
export function handleKey(state, key, hooks) {
  const k = key.toLowerCase();
  if (state.phase === 'title' && (k === 'enter' || k === ' ')) {
    return startGame(state).event;
  }
  if (state.phase === 'escaped' && (k === 'enter' || k === 'r')) {
    return restart(state).event;
  }
  if (k === 'escape') {
    if (state.panel) { state.panel = null; return 'click'; }
    if (state.selected) { state.selected = null; return 'click'; }
    return null;
  }
  if (k === 'm') { hooks.toggleMute(); return null; }
  if (state.phase !== 'playing') return null;
  if (k === 'j') {
    state.panel = state.panel === 'journal' ? null : 'journal';
    return 'click';
  }
  if (k === 'h') return takeHint(state).event;
  if (k === 'r') return restart(state).event;
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(k)) return keypadPress(state, k).event;
    if (k === 'backspace') return keypadPress(state, '⌫').event;
    if (k === 'c') return keypadPress(state, 'C').event;
  }
  if (state.panel === 'dial' && /^[1-3]$/.test(k)) {
    return turnDial(state, Number(k) - 1, 1).event;
  }
  if (state.panel === 'dial' && k === 'enter') return tryDrawer(state).event;
  return null;
}
