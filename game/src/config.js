// The Cartographer's Vault — static configuration: palette, layout, items, clues.
// Everything the other modules need to agree on lives here, so the room art,
// the puzzle state and the panels can never drift apart.

export const VIEW = { width: 1280, height: 720 };
export const HUD_H = 56;          // top bar: title, timer, locks, objective
export const INV_H = 88;          // bottom inventory bar
export const ROOM = { x: 0, y: HUD_H, w: VIEW.width, h: VIEW.height - HUD_H - INV_H };

export const PALETTE = {
  ink: '#17110b',
  parchment: '#e8d5a8',
  parchmentDim: '#c9b183',
  brass: '#c9973f',
  brassBright: '#f0c96a',
  brassDark: '#7a5a22',
  woodDark: '#3a2415',
  wood: '#5a3a20',
  woodLight: '#7d5430',
  wallTeal: '#24413f',
  wallTealDark: '#162a29',
  wallPanel: '#2e504c',
  moon: '#dfe9f5',
  moonBlue: '#8fb4d9',
  nightSky: '#101c33',
  lampGlow: '#ffb85c',
  fireOrange: '#ff8a3c',
  fireYellow: '#ffd23c',
  red: '#a63a2e',
  green: '#4d7c4f',
  cream: '#f4e9cf',
  grey: '#8a8378',
  iron: '#3c3f45',
  ironLight: '#6b7078',
};

export const FONTS = {
  display: 'Georgia, "Times New Roman", serif',
  body: 'Georgia, "Times New Roman", serif',
  mono: '"Courier New", monospace',
};

// The three locks, in the order the room teaches them.
export const LOCKS = [
  { id: 'drawer', numeral: 'I', name: 'Desk Drawer Dial', short: 'DRAWER DIAL' },
  { id: 'safe', numeral: 'II', name: 'Wall Safe Keypad', short: 'SAFE KEYPAD' },
  { id: 'door', numeral: 'III', name: 'Vault Door', short: 'VAULT DOOR' },
];

// Puzzle answers. Each is written somewhere in the room, in plain sight.
export const ANSWERS = {
  drawerDial: [7, 4, 2],        // the grandfather clock stopped at 7:42
  safeKeypad: '2806',           // chart: MERIDIAN 28 · PARALLEL 06
  leverOrder: ['moon', 'star', 'wave'], // revealed by the moon lens on the painting
};

export const ITEMS = {
  chart: {
    id: 'chart', name: 'Torn Chart', icon: 'chart',
    blurb: 'A torn corner of a sea chart. Two numbers are circled in red ink: 28 and 06.',
  },
  brassKey: {
    id: 'brassKey', name: 'Brass Key', icon: 'key',
    blurb: 'A heavy brass key, stamped with a tiny compass rose. It must fit the vault door padlock.',
  },
  fuse: {
    id: 'fuse', name: 'Glass Fuse', icon: 'fuse',
    blurb: 'A glass cartridge fuse. The fuse box by the door is missing exactly one of these.',
  },
  crank: {
    id: 'crank', name: 'Crank Handle', icon: 'crank',
    blurb: 'An iron crank with a wooden grip. There is a square socket on the vault door mechanism.',
  },
  moonLens: {
    id: 'moonLens', name: 'Moon Lens', icon: 'lens',
    blurb: 'A disc of pale blue glass. Held to the light, faint writing swims into view.',
  },
};
export const ITEM_ORDER = ['chart', 'brassKey', 'fuse', 'crank', 'moonLens'];

// Clues are collected into the journal the moment the player notices them.
export const CLUES = {
  clock: {
    id: 'clock', title: 'The stopped clock',
    text: 'The grandfather clock stopped at 7:42. Its hands have not moved in years — someone set them on purpose.',
  },
  chartNumbers: {
    id: 'chartNumbers', title: 'Circled numbers',
    text: 'On the great chart, two numbers are ringed in red: MERIDIAN 28 and PARALLEL 06.',
  },
  tornChart: {
    id: 'tornChart', title: 'Torn chart corner',
    text: 'The torn chart corner reads: "…the safe remembers where the meridian crosses the parallel."',
  },
  safeDark: {
    id: 'safeDark', title: 'A dead keypad',
    text: 'The safe keypad is dark. No power. The fuse box beside the door hums with an empty slot.',
  },
  painting: {
    id: 'painting', title: 'The star painting',
    text: 'A painting of a harbour under three bright marks: a moon, a star and a wave. Something is written beneath, too faint to read.',
  },
  lensWriting: {
    id: 'lensWriting', title: 'Writing in moonlight',
    text: 'Through the moon lens the painting reads: "First the MOON wakes, then the STAR answers, last the WAVE lets go."',
  },
  doorMechanism: {
    id: 'doorMechanism', title: 'The vault door',
    text: 'Three things hold the door: a brass padlock, a chain wound by a crank socket, and three symbol levers — moon, star, wave.',
  },
  bookSpines: {
    id: 'bookSpines', title: 'Atlas spines',
    text: 'The atlases are shelved by year. One spine is lettered in gold: "TIME IS THE FIRST KEY."',
  },
};

// Hotspots: rectangles in view coordinates, drawn by art.js, hit-tested by input.js.
export const HOTSPOTS = [
  { id: 'window', name: 'Moonlit Window', x: 52, y: 92, w: 178, h: 258 },
  { id: 'fireplace', name: 'Fireplace', x: 40, y: 402, w: 196, h: 182 },
  { id: 'bookshelf', name: 'Atlas Bookshelf', x: 248, y: 104, w: 184, h: 372 },
  { id: 'chart', name: 'Great Sea Chart', x: 456, y: 96, w: 212, h: 208 },
  { id: 'clock', name: 'Grandfather Clock', x: 686, y: 88, w: 82, h: 392 },
  { id: 'painting', name: 'Star Painting', x: 786, y: 96, w: 150, h: 158 },
  { id: 'safe', name: 'Wall Safe — Lock II', x: 792, y: 292, w: 146, h: 184 },
  { id: 'fusebox', name: 'Fuse Box', x: 948, y: 268, w: 44, h: 86 },
  { id: 'door', name: 'Vault Door — Lock III', x: 1002, y: 84, w: 216, h: 492 },
  { id: 'desk', name: "Cartographer's Desk", x: 292, y: 438, w: 356, h: 150 },
  { id: 'drawer', name: 'Locked Drawer — Lock I', x: 452, y: 492, w: 176, h: 78 },
  { id: 'globe', name: 'Brass Globe', x: 664, y: 420, w: 104, h: 168 },
  { id: 'rug', name: 'Compass Rug', x: 470, y: 596, w: 340, h: 40 },
];

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// Score economy: generous base, hints and mistakes cost, speed rewards.
export const SCORING = {
  base: 1000,
  hintCost: 75,
  wrongCost: 25,
  perSecond: 1,
  floor: 100,
};

export function gradeFor(score) {
  if (score >= 850) return { grade: 'S', title: 'Master Cartographer' };
  if (score >= 700) return { grade: 'A', title: 'Seasoned Navigator' };
  if (score >= 550) return { grade: 'B', title: 'Chart Reader' };
  if (score >= 400) return { grade: 'C', title: 'Harbour Apprentice' };
  return { grade: 'D', title: 'Lost at Sea — but out!' };
}

export const STORY = {
  title: "The Cartographer's Vault",
  subtitle: 'An escape room in one lamplit study',
  intro: [
    'Old Marlow the cartographer locked his life\u2019s work in this study',
    'and hid the way out in plain sight — in clocks, charts and stars.',
    'The door has sealed behind you. Three locks stand between you',
    'and the night air. Everything you need is already in the room.',
  ],
  howTo: [
    'Click objects to examine them. Hover shows what you are looking at.',
    'Found items go to your inventory — select one, then click where to use it.',
    'Clues you notice are written into your journal (J). Hints cost score (H).',
    'Open all three locks, in order, and walk out.',
  ],
};
