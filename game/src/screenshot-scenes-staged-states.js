// screenshot-scenes-staged-states.js — staged demo states (?shot=cover|map|
// reward|boss) built with the real engine, catalogs and map generator, so
// screenshots are genuine renders of mid-run moments of the game itself.

import { makeSeededRng } from './seeded-rng.js';
import { starterDeck } from './card-catalog-36-cards.js';
import { ENEMY_CATALOG, BOSS, scaleEnemy } from './enemy-catalog-intents.js';
import { generateRunMap } from './run-map-branching-rooms.js';
import { startCombat } from './combat-engine-energy-block-status.js';

function stagedRun(seed) {
  const rng = makeSeededRng(seed);
  const map = generateRunMap(rng);
  // Walk a real path to row 5 so the map shows visited + reachable rooms.
  let current = map.nodes.r0n0;
  current.visited = true;
  while (current.row < 5) {
    const next = map.nodes[current.next[Math.floor(current.next.length / 2)]];
    next.visited = true;
    current = next;
  }
  const deck = starterDeck().concat([
    { id: 'maelstrom', up: false }, { id: 'venom_chart', up: true },
    { id: 'tideglass_edge', up: false }, { id: 'star_fix', up: false },
    { id: 'reef_hook', up: true }, { id: 'tide_wall', up: false },
  ]);
  return {
    seed, hp: 57, maxHp: 72, gold: 148, deck,
    relics: ['tideglass_lens', 'brass_compass', 'storm_lantern', 'pearl_purse'],
    potions: ['healing_draught', 'energy_tonic', 'blast_flask'],
    map, currentNodeId: current.id, floor: 6, kills: 9, startedAt: Date.now(),
  };
}

function stagedCombat(run, seed, enemyIds, handIds) {
  const rng = makeSeededRng(seed);
  const enemies = enemyIds.map((id) => {
    const def = id === BOSS.id ? BOSS : ENEMY_CATALOG.find((e) => e.id === id);
    return scaleEnemy(def, run.floor, rng);
  });
  const combat = startCombat(run, enemies, rng);
  combat.piles.hand = handIds.map((id) => ({ id, up: id === 'reef_hook' }));
  combat.piles.draw = run.deck.slice(0, 7).map((c) => ({ ...c }));
  combat.piles.discard = run.deck.slice(7, 11).map((c) => ({ ...c }));
  combat.piles.exhaust = [{ id: 'fair_wind', up: false }];
  return combat;
}

export function stageCoverCombatScene(state) {
  const run = stagedRun(state.seed);
  const combat = stagedCombat(run, state.seed + 7,
    ['reef_crab', 'ink_octopus', 'lantern_eel'],
    ['tideglass_edge', 'maelstrom', 'reef_hook', 'tide_wall', 'venom_chart', 'compass_jab']);
  combat.turn = 3; combat.energy = 2; combat.maxEnergy = 3; combat.block = 9; combat.str = 1;
  combat.enemies[0].hp = 21; combat.enemies[0].vuln = 2;
  combat.enemies[0].intent = { kind: 'attack', amount: 7, hits: 1 };
  combat.enemies[1].hp = 29; combat.enemies[1].poison = 4;
  combat.enemies[1].intent = { kind: 'attack', amount: 6, hits: 2 };
  combat.enemies[2].hp = 18; combat.enemies[2].weak = 1;
  combat.enemies[2].intent = { kind: 'debuff', amount: 1, hits: 1 };
  combat.log = ['— Turn 3: draw 5, energy 3 —', 'Played Reef Hook+.',
    'Poison deals 4 to Ink Octopus.', 'Reef Crab attacks for 7 — blocked!'];
  state.run = run; state.combat = combat; state.screen = 'combat'; state.selected = 0;
  state.floaters = [
    { x: 520, y: 300, text: '-13', color: '#ffd166' },
    { x: 800, y: 270, text: '☠ 4', color: '#b9fbc0' },
    { x: 210, y: 330, text: '🛡 +9', color: '#aee7ff' },
  ];
}

export function stageBranchingMapScene(state) {
  state.run = stagedRun(state.seed);
  state.screen = 'map'; state.selected = null; state.floaters = [];
}

export function stageCardRewardScene(state) {
  state.run = stagedRun(state.seed);
  state.reward = {
    gold: 34, potion: 'venom_flask', relic: null, kind: 'elite',
    cards: [{ id: 'sunken_meridian', up: false }, { id: 'coral_armor', up: false },
      { id: 'broadside', up: false }],
  };
  state.screen = 'reward'; state.selected = null; state.floaters = [];
}

export function stageBossFightScene(state) {
  const run = stagedRun(state.seed);
  run.floor = 14; run.hp = 41;
  const combat = stagedCombat(run, state.seed + 13, [BOSS.id],
    ['final_bearing', 'perfect_chart', 'canvas_guard', 'drowned_bell', 'anchor_drop']);
  combat.turn = 6; combat.energy = 3; combat.maxEnergy = 4; combat.block = 12; combat.str = 2;
  combat.powers = ['energy1', 'draw1'];
  combat.enemies[0].hp = 118; combat.enemies[0].maxHp = 150;
  combat.enemies[0].vuln = 1; combat.enemies[0].poison = 6; combat.enemies[0].str = 3;
  combat.enemies[0].intent = { kind: 'attack', amount: 15, hits: 1 };
  combat.log = ['— Turn 6: draw 6, energy 4 —', "Played Cartographer's Mastery.",
    'Poison deals 6 to the Admiral.', 'The Admiral buffs (+3 Strength).'];
  state.run = run; state.combat = combat; state.screen = 'combat'; state.selected = null;
  state.floaters = [
    { x: 880, y: 240, text: '-20', color: '#ffd166' },
    { x: 210, y: 330, text: '🛡 +12', color: '#aee7ff' },
  ];
}

export function applyScreenshotScene(state, name) {
  if (name === 'cover' || name === 'play') stageCoverCombatScene(state);
  else if (name === 'map') stageBranchingMapScene(state);
  else if (name === 'reward') stageCardRewardScene(state);
  else if (name === 'boss' || name === 'end') stageBossFightScene(state);
  else return false;
  return true;
}
