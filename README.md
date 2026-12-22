# The Cartographer's Vault

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/srakart28/cartographers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/srakart28/cartographers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room game built for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600):
one Victorian cartographer's study at night, shown in a single frame, with
three locks, clues hidden in plain sight, a combination dial, a numeric
keypad, and an inventory of everything you find.

Old Marlow the cartographer locked his life's work in this study and hid the
way out where anyone could see it — in a stopped clock, a circled sea chart
and a painting that only speaks in moonlight. The vault door has sealed
behind you. Everything you need is already in the room.

## The three locks

1. **Lock I — Desk drawer dial.** Three brass dials. A gold-lettered atlas
   spine says *TIME IS THE FIRST KEY*, and the grandfather clock stopped at
   a very deliberate time. Inside: a brass key and a glass fuse.
2. **Lock II — Wall safe keypad.** The keypad is dead until the fuse goes
   into the fuse box. Four digits: where the meridian crosses the parallel,
   ringed in red on the great chart. Inside: a crank handle and a moon lens.
3. **Lock III — Vault door.** Brass padlock, a chain wound by the crank, and
   three symbol levers — moon, star, wave — in the order the painting
   reveals through the moon lens.

## How to play

- **Click** objects in the room to examine them; hover shows a name tag.
- Found items land in the **inventory bar** at the bottom. Click an item to
  select it, then click where to use it (fuse → fuse box, key → door,
  moon lens → painting…).
- Clues you notice are written into your **journal**.
- The HUD tracks the objective, elapsed time, locks opened and score.
  Hints and mistakes cost score; escaping fast earns it back.
- Sounds are synthesized live with WebAudio — no audio files, no network.

### Controls

| Input | Action |
| --- | --- |
| Mouse click | Examine, pick up, use selected item, press panels |
| `0`–`9`, `Backspace`, `C` | Safe keypad entry |
| `1`–`3`, `Enter` | Turn drawer dials, try the drawer |
| `J` | Clue journal |
| `H` | Hint (costs score) |
| `M` | Mute / unmute |
| `R` | Restart |
| `Esc` | Close panel / deselect item |

## Run it

The game is static files under `game/` with no build step and no network
requests. Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # http://localhost:4173/
```

Screenshot staging (the exact states in `screenshots/`):
`?shot=cover`, `?shot=keypad`, `?shot=dial`, `?shot=escape`.

## Layout

- `game/index.html` — the page; `game/src/` — one module per job:
  `config.js` (palette, items, clues, answers), `state.js` (pure puzzle
  logic, headless-testable), `art.js` (the room, drawn on canvas),
  `panels.js` (title, dial, keypad, door, journal, ending),
  `inventory.js` (HUD + inventory bar), `input.js`, `audio.js`
  (synthesized sound), `shots.js` (screenshot staging), `main.js` (loop).
- `main.ts` — validates the tree (offline, screenshot caps), copies
  `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and
  writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game itself, 1280×720.

## License

MIT — see [LICENSE](LICENSE).
