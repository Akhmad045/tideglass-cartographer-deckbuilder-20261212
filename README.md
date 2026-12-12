# 🧭 Tideglass Cartographer — Roguelike Deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=4g7knchf)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Akhmad045/tideglass-cartographer-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=4g7knchf)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Akhmad045/tideglass-cartographer-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=4g7knchf)

Entry for the make.fun bounty **"Make the best roguelike deckbuilder game"**:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600 (referral code `4g7knchf`).

The archipelago drowned, but its charts still fight. You are the last
cartographer of a sunken sea: build a deck of tides, currents and living maps,
sail a branching chart of 14 rooms, and face the **Admiral of the Sunken
Meridian**. Death ends the run — the deck you build is your only weapon.

## The complete game

- **Branching run map** — 13 rows of rooms (⚔ combat, ☠ elite, 🔥 rest,
  🪙 shop, ? event, 💎 treasure) ending in a 👑 boss. Choose your route;
  every run's chart is generated from its seed.
- **Turn-based card combat** — 3 ⚡ Energy per turn, draw 5, with hand /
  draw / discard / exhaust piles, Block, and status effects: Vulnerable,
  Weak, Poison, Strength, Thorns and persistent Powers.
- **Telegraphed enemy intents** — every enemy banner shows exactly what it
  will do next (⚔ Attack 7, 🛡 Defend, ⬆ Buff, ⬇ Weaken, ☠ Poison), so
  every turn is a planning puzzle.
- **36 distinct cards** — Attacks, Skills and Powers across
  starter/common/uncommon/rare, each with an upgraded (+) form and original
  nautical flavour. Card rewards after every fight, with a skip option.
- **12 relics** with real hooks (starting Block/Strength/Energy, gold bonus,
  shop discount, extra reward choice…), **6 potions** in 3 slots, gold,
  a floating market shop (buy cards/relics/potions, remove a card), rest
  sites (heal / upgrade / remove), 5 mystery events with real choices, and
  treasure rooms.
- **10 reef-beast enemies, 3 elites and a boss**, all with original inline-SVG
  art and distinct intent patterns. Victory and defeat summary screens with
  run stats; meta stats (runs / victories / best floor) persist.
- **Keyboard + mouse** — click a card then a target, or press `1–9`;
  `E`/`Space` ends the turn, `D` views your deck, `H` help, `Esc` cancels.
- **Synthesized sound** — WebAudio SFX (cards, hits, blocks, coins, stings)
  and a sea-shanty music loop, both toggleable. No audio files.
- **Seeded runs + auto-save** — the title screen shows the seed
  (`?seed=anything` reproduces a voyage); your run saves to localStorage and
  can be continued. Fully offline: static files under `game/`, no network.

## Play it

Serve the `game/` folder with any static server and open `index.html`
(desktop Chrome), e.g. `node serve.ts` then http://localhost:8080 — or open
the hosted copy from the bounty page. Screenshot scenes used for the entry
shots are built into the game: `?shot=cover`, `?shot=map`, `?shot=reward`,
`?shot=boss`.

## Source layout (one job per file)

| File | Job |
|---|---|
| `game/index.html` + `game/style.css` | Page shell and the deep-teal/parchment theme |
| `game/src/seeded-rng.js` | Deterministic mulberry32 RNG |
| `game/src/card-catalog-36-cards.js` | All 36 cards, upgrades, rewards |
| `game/src/enemy-catalog-intents.js` | Enemies, elites, boss, intent patterns |
| `game/src/relic-and-potion-catalog.js` | 12 relics, 6 potions |
| `game/src/deck-piles-draw-discard-exhaust.js` | The four combat piles |
| `game/src/combat-engine-energy-block-status.js` | Pure combat engine (energy/block/status) |
| `game/src/run-map-branching-rooms.js` | Branching room-map generator |
| `game/src/events-shop-rest-rewards.js` | Events, shop pricing, rest options |
| `game/src/audio-synth-webaudio.js` | Synthesized SFX + music |
| `game/src/card-and-enemy-art-svg.js` | Original inline-SVG art |
| `game/src/renderer-combat-map-panels.js` | Every screen's rendering |
| `game/src/screenshot-scenes-staged-states.js` | Staged screenshot states |
| `game/src/main-game-loop-input.js` | State, run flow, input, save/continue |
| `main.ts` + `vendor/makefun-game.ts` | Hands `game/` + `screenshots/` to `/output` with the dossier |

## Screenshots

1. `1-cover-combat-hand-energy-intents.jpg` — mid-combat: fanned hand, ⚡ 2/3
   energy orb, three enemies with intent banners, Block/Strength, relics,
   potions and piles.
2. `2-branching-map-rooms-boss.jpg` — the branching chart of rooms to the boss.
3. `3-card-reward-choice.jpg` — post-victory card reward (rare/uncommon choice).
4. `4-boss-admiral-fight.jpg` — the Admiral of the Sunken Meridian, turn 6.

## License

MIT — see [LICENSE](LICENSE).
