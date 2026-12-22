// The Cartographer's Vault — hand-in program for the make.fun
// best-escape-room-game bounty. Validates the game tree and the
// screenshots, copies game/ + screenshots/ to the output directory
// (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it), writes
// a manifest, and builds dossier.json with the kit's buildDossier.
// Run twice, the dossier is byte-identical: everything is sorted and
// nothing embeds a timestamp.

import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync,
  rmSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const GAME_DIR = join(ROOT, 'game');
const SHOTS_DIR = join(ROOT, 'screenshots');
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// Caps from the bounty rules: 160 KiB dossier text, 3-4 screenshots
// of at most 256 KiB each.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
};

const TEXT_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.txt', '.md']);
const MAX_SCREENSHOT_BYTES = 256 * 1024;
const MAX_INDEX_BYTES = 1024 * 1024;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isSymbolicLink()) fail(`symlink not allowed in game tree: ${relative(ROOT, full)}`);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

// The game must be fully offline: no http(s) references, no
// protocol-relative URLs, no network APIs in any shipped text file.
function validateNoExternalRefs(files: string[]): void {
  const banned: Array<[RegExp, string]> = [
    [/https?:\/\//i, 'http(s) URL'],
    [/(?:src|href)\s*=\s*["']\/\//i, 'protocol-relative URL'],
    [/\bfetch\s*\(/, 'fetch() call'],
    [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
    [/\bWebSocket\b/, 'WebSocket'],
    [/@import\b/, 'CSS @import'],
  ];
  for (const file of files) {
    if (!TEXT_EXTENSIONS.has(extname(file).toLowerCase())) continue;
    const text = readFileSync(file, 'utf8');
    for (const [pattern, label] of banned) {
      if (pattern.test(text)) {
        fail(`${relative(ROOT, file)} contains a ${label}; the game must play offline`);
      }
    }
  }
}

function validateGameTree(): string[] {
  const indexHtml = join(GAME_DIR, 'index.html');
  if (!existsSync(indexHtml)) fail('game/index.html is missing');
  const indexSize = statSync(indexHtml).size;
  if (indexSize > MAX_INDEX_BYTES) fail(`game/index.html is ${indexSize} bytes, over the 1 MiB cap`);
  const files = walk(GAME_DIR);
  if (files.length === 0) fail('game/ is empty');
  validateNoExternalRefs(files);
  return files;
}

// Screenshots: 3-4 real JPEG/PNG renders, each at most 256 KiB,
// long side at most 1280, short side at least 480.
function imageSize(bytes: Buffer, name: string): { width: number; height: number; kind: string } {
  if (bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), kind: 'PNG' };
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      const length = bytes.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        return {
          height: bytes.readUInt16BE(offset + 5),
          width: bytes.readUInt16BE(offset + 7),
          kind: 'JPEG',
        };
      }
      offset += 2 + length;
    }
  }
  return fail(`${name} is not a readable PNG or JPEG`);
}

function validateScreenshots(): string[] {
  if (!existsSync(SHOTS_DIR)) fail('screenshots/ is missing');
  const names = readdirSync(SHOTS_DIR)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < 3 || names.length > 4) {
    fail(`screenshots/ holds ${names.length} files; the bounty wants 3 or 4`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) fail(`bad screenshot name: ${name}`);
    const bytes = readFileSync(join(SHOTS_DIR, name));
    if (bytes.length > MAX_SCREENSHOT_BYTES) {
      fail(`${name} is ${bytes.length} bytes, over the 256 KiB cap`);
    }
    const { width, height, kind } = imageSize(bytes, name);
    const longSide = Math.max(width, height);
    const shortSide = Math.min(width, height);
    if (longSide > 1280) fail(`${name} long side ${longSide}px exceeds 1280`);
    if (shortSide < 480) fail(`${name} short side ${shortSide}px is under 480`);
    console.log(`screenshot ${name}: ${kind} ${width}x${height}, ${bytes.length} bytes`);
  }
  return names;
}

// Empty the output directory without removing it — the grader mounts
// /output, and deleting the mount point itself breaks the hand-in.
function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  const gameFiles = validateGameTree();
  const shotNames = validateScreenshots();
  console.log(`game/: ${gameFiles.length} files, offline check passed`);

  emptyOutputDir(OUTPUT_DIR);
  cpSync(GAME_DIR, join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(SHOTS_DIR, join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  const manifest = {
    game: "The Cartographer's Vault",
    bounty: 'best-escape-room-game-20261221-1600',
    entry: 'game/index.html',
    files: gameFiles.map((file) => relative(ROOT, file)),
    screenshots: shotNames.map((name) => `screenshots/${name}`),
  };
  writeFileSync(join(OUTPUT_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  console.log(`dossier.json: ${dossier.length} bytes`);
  console.log(`hand-in complete -> ${OUTPUT_DIR}`);
}

main();
