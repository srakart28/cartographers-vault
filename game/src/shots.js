// Deterministic screenshot staging for The Cartographer's Vault.
// ?shot=cover|keypad|dial|escape puts the real game into a real,
// reachable state (same state module, same renderer) so the four
// screenshots are honest renders that tell the whole story:
// room + locks + clue + inventory, keypad, dial, escape.

import {
  startGame, examine, turnDial, tryDrawer, insertFuse, keypadPress,
  useBrassKeyOnDoor, fitCrank, windChain, useMoonLensOnPainting,
  pullLever, selectItem,
} from './state.js';

function playToDrawerOpen(state) {
  startGame(state);
  examine(state, 'desk');       // torn chart
  examine(state, 'clock');      // 7:42
  examine(state, 'bookshelf');  // time is the first key
  examine(state, 'chart');      // 28 · 06
  examine(state, 'painting');
  examine(state, 'drawer');     // opens dial panel
  [7, 4, 2].forEach((digit, i) => {
    for (let k = 0; k < digit; k += 1) turnDial(state, i, 1);
  });
  tryDrawer(state);             // brass key + fuse
}

function playToSafeOpen(state) {
  playToDrawerOpen(state);
  selectItem(state, 'fuse');
  insertFuse(state);
  examine(state, 'safe');       // opens keypad panel
  ['2', '8', '0', '6'].forEach((d) => keypadPress(state, d));
  // crank + moon lens now in inventory
}

export function stageShot(state, shot) {
  if (shot === 'cover') {
    // Mid-game: two locks beaten, inventory full, door still chained,
    // clock and chart clues in plain sight, objective on the last lock.
    playToSafeOpen(state);
    selectItem(state, 'moonLens');
    useMoonLensOnPainting(state);
    state.elapsed = 214;        // 03:34 on the HUD timer
    state.hintsUsed = 0;
    state.panel = null;
    state.selected = 'brassKey';
    state.message = 'Lock III: the brass key fits the vault door padlock.';
    state.messageKind = 'info';
    return { hoverId: 'door', fixedTime: 12.5 };
  }
  if (shot === 'keypad') {
    playToDrawerOpen(state);
    selectItem(state, 'fuse');
    insertFuse(state);
    examine(state, 'safe');
    keypadPress(state, '2');
    keypadPress(state, '8');
    state.elapsed = 156;
    state.message = 'Entered 28… where the meridian crosses the parallel.';
    state.messageKind = 'info';
    return { hoverId: null, fixedTime: 8.25 };
  }
  if (shot === 'dial') {
    startGame(state);
    examine(state, 'desk');
    examine(state, 'clock');
    examine(state, 'bookshelf');
    examine(state, 'chart');
    examine(state, 'drawer');
    [7, 4, 1].forEach((digit, i) => {
      for (let k = 0; k < digit; k += 1) turnDial(state, i, 1);
    });
    state.elapsed = 74;
    state.message = 'The clock stopped at 7:42. Three dials, three digits.';
    state.messageKind = 'info';
    return { hoverId: null, fixedTime: 5.5 };
  }
  if (shot === 'escape') {
    playToSafeOpen(state);
    selectItem(state, 'moonLens');
    useMoonLensOnPainting(state);
    useBrassKeyOnDoor(state);
    fitCrank(state);
    windChain(state);
    examine(state, 'door');
    state.elapsed = 287;
    pullLever(state, 'moon');
    pullLever(state, 'star');
    pullLever(state, 'wave');   // escaped, final score computed
    state.panel = null;
    return { hoverId: null, fixedTime: 16.75 };
  }
  return null;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'keypad', 'dial', 'escape'].includes(shot) ? shot : null;
}
