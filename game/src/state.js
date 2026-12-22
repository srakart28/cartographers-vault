// Pure puzzle state for The Cartographer's Vault.
// No DOM, no canvas: every action takes a state and returns
// { ok, message, event } so a headless play-test can drive the whole
// chain from first click to escape, exactly as the browser does.

import { ANSWERS, CLUES, ITEMS, SCORING, gradeFor } from './config.js';

export function createState() {
  return {
    phase: 'title',            // title | playing | escaped
    startedAt: null,           // seconds clock value when play began
    elapsed: 0,                // seconds of play, advanced by tick()
    inventory: [],             // item ids, in pickup order
    selected: null,            // currently selected inventory item id
    clues: [],                 // clue ids in the journal, in found order
    log: [],                   // recent examine messages (newest last)
    locks: { drawer: false, safe: false, door: false },
    dial: [0, 0, 0],           // drawer combination dials
    keypadEntry: '',           // digits typed into the safe keypad
    fuseInserted: false,
    padlockOpen: false,
    crankFitted: false,
    chainWound: false,
    leverProgress: [],         // symbols pulled, in order
    chartTaken: false,
    hintsUsed: 0,
    mistakes: 0,
    panel: null,               // 'dial' | 'keypad' | 'door' | 'journal' | null
    message: '',
    messageKind: 'info',       // info | good | bad
    escapedAt: null,
    finalScore: null,
  };
}

function say(state, message, kind = 'info', event = null) {
  state.message = message;
  state.messageKind = kind;
  state.log.push(message);
  if (state.log.length > 40) state.log.shift();
  return { ok: kind !== 'bad', message, event };
}

export function addClue(state, clueId) {
  if (!state.clues.includes(clueId)) {
    state.clues.push(clueId);
    return true;
  }
  return false;
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpened(state) {
  return ['drawer', 'safe', 'door'].filter((k) => state.locks[k]).length;
}

export function startGame(state) {
  state.phase = 'playing';
  state.elapsed = 0;
  return say(state, 'The door clicks shut behind you. Three locks. One room. Begin.', 'info', 'start');
}

export function tick(state, dtSeconds) {
  if (state.phase === 'playing') state.elapsed += dtSeconds;
}

export function computeScore(state) {
  const raw = SCORING.base
    - Math.floor(state.elapsed) * SCORING.perSecond
    - state.hintsUsed * SCORING.hintCost
    - state.mistakes * SCORING.wrongCost;
  return Math.max(SCORING.floor, raw);
}

export function selectItem(state, itemId) {
  if (!hasItem(state, itemId)) return { ok: false, message: 'You do not have that.', event: null };
  state.selected = state.selected === itemId ? null : itemId;
  const item = ITEMS[itemId];
  return say(state, state.selected ? `${item.name}: ${item.blurb}` : 'Put away.', 'info', 'select');
}

// ---- examining the room -------------------------------------------------

export function examine(state, hotspotId) {
  switch (hotspotId) {
    case 'clock': {
      const fresh = addClue(state, 'clock');
      return say(state, fresh
        ? 'The grandfather clock is stopped at 7:42. Dust on the pendulum, none on the hands — set by hand, on purpose.'
        : 'Still 7:42. The clock is not telling the time; it is telling you something.', 'info', 'clue');
    }
    case 'chart': {
      const fresh = addClue(state, 'chartNumbers');
      return say(state, fresh
        ? 'A great sea chart. Two numbers are ringed in red ink: MERIDIAN 28 · PARALLEL 06.'
        : 'MERIDIAN 28 · PARALLEL 06, ringed in red. Where they cross, a tiny safe is drawn.', 'info', 'clue');
    }
    case 'bookshelf': {
      const fresh = addClue(state, 'bookSpines');
      return say(state, fresh
        ? 'Atlases by the hundred. One spine is lettered in gold: "TIME IS THE FIRST KEY."'
        : 'Atlas after atlas. The gold spine still reads: "TIME IS THE FIRST KEY."', 'info', 'clue');
    }
    case 'painting': {
      if (state.selected === 'moonLens') return useMoonLensOnPainting(state);
      const fresh = addClue(state, 'painting');
      return say(state, fresh
        ? 'A harbour at night under a moon, a star and a wave. Faint writing runs beneath — too pale to read by lamplight.'
        : 'Moon, star, wave. The writing beneath stays just out of reach.', 'info', 'clue');
    }
    case 'window':
      return say(state, 'Moonlight over the harbour. The window is barred with brass — Marlow trusted no one, not even the moon.', 'info', null);
    case 'fireplace':
      return say(state, 'A low fire, banked for the night. In the ash, the ghost of a burned chart curls and settles.', 'info', null);
    case 'globe':
      return say(state, 'A brass globe, oceans engraved, continents raised. It spins freely and stops, every time, with the harbour facing you.', 'info', null);
    case 'rug':
      return say(state, 'A rug woven as a compass rose. North points at the vault door. Of course it does.', 'info', null);
    case 'desk': {
      if (!state.chartTaken) {
        state.chartTaken = true;
        giveItem(state, 'chart');
        addClue(state, 'tornChart');
        return say(state, 'On the desk, weighted by a compass: a torn chart corner. "…the safe remembers where the meridian crosses the parallel." Taken.', 'good', 'pickup');
      }
      return say(state, 'Ink, dividers, a cold cup of tea. The desk drawer below has three brass dials.', 'info', null);
    }
    case 'drawer': {
      if (state.locks.drawer) return say(state, 'The drawer stands open and empty. Lock I is beaten.', 'info', null);
      state.panel = 'dial';
      return say(state, 'Three brass dials guard the drawer. Each turns 0–9. Time is the first key…', 'info', 'panel');
    }
    case 'safe': {
      if (state.locks.safe) return say(state, 'The safe hangs open, empty. Lock II is beaten.', 'info', null);
      if (!state.fuseInserted) {
        addClue(state, 'safeDark');
        state.panel = 'keypad';
        return say(state, 'A wall safe with a numeric keypad — dark and dead. No power reaches it.', 'bad', 'panel');
      }
      state.panel = 'keypad';
      return say(state, 'The keypad glows amber now. Four digits: where the meridian crosses the parallel.', 'info', 'panel');
    }
    case 'fusebox': {
      if (state.fuseInserted) return say(state, 'The fuse sits snug and the box hums softly. Power flows to the safe.', 'info', null);
      if (state.selected === 'fuse') return insertFuse(state);
      return say(state, 'A fuse box with one empty slot, labelled SAFE. It wants a glass cartridge fuse.', 'info', null);
    }
    case 'door': {
      addClue(state, 'doorMechanism');
      state.panel = 'door';
      return say(state, doorSummary(state), 'info', 'panel');
    }
    default:
      return say(state, 'Nothing there but lamplight and dust.', 'info', null);
  }
}

export function doorSummary(state) {
  if (state.locks.door) return 'The vault door stands open.';
  const parts = [];
  parts.push(state.padlockOpen ? 'padlock open' : 'brass padlock locked');
  parts.push(state.chainWound ? 'chain wound clear' : state.crankFitted ? 'crank fitted, chain still taut' : 'chain taut, crank socket empty');
  parts.push(state.leverProgress.length ? `levers: ${state.leverProgress.join(' → ')}` : 'three symbol levers untouched');
  return `The vault door: ${parts.join('; ')}.`;
}

// ---- lock I: the drawer dial --------------------------------------------

export function turnDial(state, index, delta) {
  if (state.locks.drawer) return { ok: false, message: 'Already open.', event: null };
  state.dial[index] = ((state.dial[index] + delta) % 10 + 10) % 10;
  return { ok: true, message: `Dial ${index + 1} clicks to ${state.dial[index]}.`, event: 'dial' };
}

export function tryDrawer(state) {
  if (state.locks.drawer) return say(state, 'The drawer is already open.', 'info', null);
  const correct = ANSWERS.drawerDial.every((n, i) => state.dial[i] === n);
  if (!correct) {
    state.mistakes += 1;
    return say(state, `The dials read ${state.dial.join('-')} and the drawer stays shut. A dull, final clunk.`, 'bad', 'wrong');
  }
  state.locks.drawer = true;
  state.panel = null;
  giveItem(state, 'brassKey');
  giveItem(state, 'fuse');
  return say(state, '7-4-2 — the drawer slides open! Inside: a brass key and a glass fuse. Lock I beaten (1/3).', 'good', 'lock');
}

// ---- power + lock II: the safe keypad ------------------------------------

export function insertFuse(state) {
  if (state.fuseInserted) return say(state, 'The fuse is already in.', 'info', null);
  if (!hasItem(state, 'fuse')) return say(state, 'You have no fuse to insert.', 'bad', null);
  state.fuseInserted = true;
  state.selected = null;
  return say(state, 'The fuse clicks home. Somewhere in the wall, the safe keypad wakes with an amber glow.', 'good', 'power');
}

export function keypadPress(state, key) {
  if (state.locks.safe) return { ok: false, message: 'Already open.', event: null };
  if (!state.fuseInserted) {
    return say(state, 'You press a dead key. Nothing. The keypad needs power first.', 'bad', 'wrong');
  }
  if (key === 'C') {
    state.keypadEntry = '';
    return { ok: true, message: 'Cleared.', event: 'key' };
  }
  if (key === '⌫') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    return { ok: true, message: 'Backspace.', event: 'key' };
  }
  if (!/^[0-9]$/.test(key)) return { ok: false, message: 'Not a digit.', event: null };
  if (state.keypadEntry.length >= 4) return { ok: false, message: 'Four digits is all it takes.', event: null };
  state.keypadEntry += key;
  if (state.keypadEntry.length < 4) {
    return { ok: true, message: `Entered ${state.keypadEntry}…`, event: 'key' };
  }
  return trySafe(state);
}

export function trySafe(state) {
  if (state.keypadEntry === ANSWERS.safeKeypad) {
    state.locks.safe = true;
    state.panel = null;
    state.keypadEntry = '';
    giveItem(state, 'crank');
    giveItem(state, 'moonLens');
    return say(state, '2-8-0-6 — bolts thud back and the safe swings open! Inside: a crank handle and a pale moon lens. Lock II beaten (2/3).', 'good', 'lock');
  }
  state.mistakes += 1;
  const entered = state.keypadEntry;
  state.keypadEntry = '';
  return say(state, `${entered} — the keypad buzzes red and clears. Wrong crossing.`, 'bad', 'wrong');
}

// ---- lock III: the vault door --------------------------------------------

export function useBrassKeyOnDoor(state) {
  if (state.padlockOpen) return say(state, 'The padlock already hangs open.', 'info', null);
  if (!hasItem(state, 'brassKey')) return say(state, 'The padlock wants a brass key you do not have yet.', 'bad', null);
  state.padlockOpen = true;
  state.selected = null;
  return say(state, 'The brass key turns with a deep, satisfying clack. The padlock drops open.', 'good', 'padlock');
}

export function fitCrank(state) {
  if (state.crankFitted) return say(state, 'The crank is already fitted.', 'info', null);
  if (!hasItem(state, 'crank')) return say(state, 'The square socket wants a crank handle.', 'bad', null);
  state.crankFitted = true;
  state.selected = null;
  return say(state, 'The crank seats into the square socket. It will wind the chain — once the padlock is off.', 'good', 'crank');
}

export function windChain(state) {
  if (!state.crankFitted) return say(state, 'No crank fitted — the chain cannot move.', 'bad', null);
  if (!state.padlockOpen) return say(state, 'The chain strains against the padlock and will not wind. Key first.', 'bad', 'wrong');
  if (state.chainWound) return say(state, 'The chain is already wound clear of the door.', 'info', null);
  state.chainWound = true;
  return say(state, 'You wind the crank. Link by link the chain climbs and clears the door.', 'good', 'chain');
}

export function useMoonLensOnPainting(state) {
  const fresh = addClue(state, 'lensWriting');
  state.selected = null;
  return say(state, fresh
    ? 'Through the moon lens, silver writing blooms under the painting: "First the MOON wakes, then the STAR answers, last the WAVE lets go."'
    : 'Moon, then star, then wave. The lens keeps no more secrets.', 'good', 'clue');
}

export function pullLever(state, symbol) {
  if (state.locks.door) return say(state, 'The door is already open.', 'info', null);
  if (!state.padlockOpen || !state.chainWound) {
    state.mistakes += 1;
    return say(state, 'The lever will not move while padlock and chain still hold the door.', 'bad', 'wrong');
  }
  const expected = ANSWERS.leverOrder[state.leverProgress.length];
  if (symbol !== expected) {
    state.mistakes += 1;
    state.leverProgress = [];
    return say(state, `The ${symbol} lever clangs and every lever springs back. Wrong order — the painting knows.`, 'bad', 'wrong');
  }
  state.leverProgress.push(symbol);
  if (state.leverProgress.length < ANSWERS.leverOrder.length) {
    return say(state, `The ${symbol} lever sinks with a deep thunk. ${state.leverProgress.length} of 3.`, 'good', 'lever');
  }
  state.locks.door = true;
  state.panel = null;
  state.phase = 'escaped';
  state.escapedAt = state.elapsed;
  state.finalScore = computeScore(state);
  const g = gradeFor(state.finalScore);
  return say(state, `Moon, star, wave — the vault door swings wide on moonlight. You are out! Score ${state.finalScore} (grade ${g.grade}).`, 'good', 'escape');
}

// Using a selected item on a hotspot, routed to the right mechanism.
export function useItemOn(state, itemId, hotspotId) {
  if (itemId === 'fuse' && hotspotId === 'fusebox') return insertFuse(state);
  if (itemId === 'brassKey' && hotspotId === 'door') return useBrassKeyOnDoor(state);
  if (itemId === 'crank' && hotspotId === 'door') return fitCrank(state);
  if (itemId === 'moonLens' && hotspotId === 'painting') return useMoonLensOnPainting(state);
  if (itemId === 'chart' && hotspotId === 'chart') {
    return say(state, 'You hold the torn corner to the great chart. The tear fits the harbour. 28 and 06, ringed in red.', 'info', 'clue');
  }
  if (itemId === 'moonLens' && hotspotId === 'window') {
    return say(state, 'Through the lens the moon doubles, ringed in silver. Pretty — but the painting is where it belongs.', 'info', null);
  }
  const item = ITEMS[itemId];
  return say(state, `The ${item ? item.name.toLowerCase() : 'item'} does nothing there.`, 'info', null);
}

// ---- hints ---------------------------------------------------------------

// Hints follow the chain and only ever point at the next real step.
export function nextHint(state) {
  if (!state.chartTaken) return 'Start at the desk. Marlow left something under the compass.';
  if (!state.locks.drawer) {
    if (!state.clues.includes('clock')) return 'Something in this room is stopped, and it is not shy about the numbers.';
    return 'Time is the first key. The clock stopped at 7:42 — three dials, three digits.';
  }
  if (!state.fuseInserted) return 'The drawer held a fuse. The fuse box by the door has an empty slot labelled SAFE.';
  if (!state.locks.safe) {
    if (!state.clues.includes('chartNumbers')) return 'The keypad is awake. Now find four digits written large somewhere in the room.';
    return 'Where the meridian crosses the parallel: 28, then 06.';
  }
  if (!state.padlockOpen) return 'The brass key from the drawer fits the vault door padlock.';
  if (!state.crankFitted) return 'The crank from the safe fits the square socket on the door.';
  if (!state.chainWound) return 'Wind the crank to lift the chain clear.';
  if (!state.clues.includes('lensWriting')) return 'The moon lens reveals writing. Try it on the painting.';
  return 'Moon wakes, star answers, wave lets go. Pull the levers in that order.';
}

export function takeHint(state) {
  state.hintsUsed += 1;
  const hint = nextHint(state);
  return say(state, `Hint (−${SCORING.hintCost}): ${hint}`, 'info', 'hint');
}

export function objective(state) {
  if (state.phase === 'escaped') return 'Escaped — the night air is yours.';
  if (!state.locks.drawer) return 'Lock I: open the desk drawer.';
  if (!state.fuseInserted) return 'Restore power to the safe keypad.';
  if (!state.locks.safe) return 'Lock II: open the wall safe.';
  if (!state.padlockOpen) return 'Lock III: unlock the padlock.';
  if (!state.crankFitted) return 'Lock III: fit the crank.';
  if (!state.chainWound) return 'Lock III: wind the chain clear.';
  return 'Lock III: pull the levers in the painting\u2019s order.';
}

export function restart(state) {
  const fresh = createState();
  Object.assign(state, fresh);
  return startGame(state);
}
