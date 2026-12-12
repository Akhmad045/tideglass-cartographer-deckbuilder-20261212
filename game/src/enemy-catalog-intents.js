// enemy-catalog-intents.js — reef beasts, elites and the boss, each with a
// telegraphed intent pattern the player can plan around (attack / defend /
// buff / debuff / poison), shown above the enemy before it acts.

const E = (id, name, hp, art, moves, flavor) => ({ id, name, hp, art, moves, flavor });
// move: [weight, kind, amount, hits?]  kind: attack|defend|buff|debuff|poison
export const ENEMY_CATALOG = [
  E('reef_crab', 'Reef Crab', 28, 'crab', [[3, 'attack', 6], [2, 'defend', 7], [1, 'attack', 3, 2]], 'It guards the shallows.'),
  E('lantern_eel', 'Lantern Eel', 24, 'eel', [[3, 'attack', 5], [2, 'debuff', 1], [1, 'attack', 9]], 'Its light is a lie.'),
  E('barnacle_brute', 'Barnacle Brute', 40, 'brute', [[2, 'attack', 8], [2, 'defend', 9], [1, 'buff', 2]], 'A wreck that learned to walk.'),
  E('siren_of_shallows', 'Siren of the Shallows', 27, 'siren', [[2, 'attack', 7], [2, 'debuff', 2], [1, 'poison', 3]], 'Her song charts your doom.'),
  E('tide_shark', 'Tide Shark', 34, 'shark', [[3, 'attack', 8], [1, 'attack', 4, 2], [1, 'buff', 1]], 'It smells ink and blood.'),
  E('ink_octopus', 'Ink Octopus', 32, 'octopus', [[2, 'attack', 5, 2], [2, 'poison', 3], [1, 'defend', 8]], 'Eight arms, no mercy.'),
  E('hermit_warden', 'Hermit Warden', 37, 'hermit', [[2, 'defend', 10], [3, 'attack', 7], [1, 'buff', 2]], 'Its shell is a stolen lighthouse.'),
  E('glass_jellyfish', 'Glass Jellyfish', 22, 'jelly', [[2, 'poison', 4], [2, 'attack', 6], [1, 'debuff', 1]], 'Beautiful. Venomous. Drifting.'),
  E('wreck_turtle', 'Wreck Turtle', 47, 'turtle', [[2, 'attack', 9], [2, 'defend', 10], [1, 'attack', 6, 2]], 'It carries a sunken galleon.'),
  E('drowned_captain', 'Drowned Captain', 39, 'captain', [[3, 'attack', 9], [1, 'buff', 2], [1, 'debuff', 1]], 'Still giving orders to the dead.'),
];

export const ELITE_CATALOG = [
  E('buoy_golem', 'Buoy Golem', 72, 'golem', [[2, 'attack', 12], [2, 'defend', 12], [1, 'attack', 7, 2]], 'It rings when it kills.'),
  E('kraken_spawn', 'Kraken Spawn', 68, 'kraken', [[2, 'attack', 6, 3], [1, 'poison', 5], [1, 'buff', 2]], 'Only a child. Still enormous.'),
  E('mirror_siren', 'Mirror Siren', 62, 'siren', [[2, 'attack', 11], [2, 'debuff', 2], [1, 'defend', 12]], 'She sings with your voice.'),
];

export const BOSS = E('admiral_sunken_meridian', 'Admiral of the Sunken Meridian', 150, 'admiral',
  [[3, 'attack', 14], [1, 'attack', 7, 3], [1, 'buff', 3], [1, 'debuff', 2], [1, 'defend', 16]],
  'He drowned the world to rule the map.');

export function scaleEnemy(def, floor, rng) {
  const hpScale = 1 + Math.max(0, floor - 1) * 0.035;
  const hp = Math.round(def.hp * hpScale * rng.int(92, 108) / 100);
  return {
    id: def.id, name: def.name, art: def.art, flavor: def.flavor, moves: def.moves,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, poison: 0,
    intent: null, lastMove: null, uid: Math.floor(rng.next() * 1e9),
  };
}

export function rollEncounter(floor, kind, rng) {
  if (kind === 'boss') return [scaleEnemy(BOSS, 1, rng)];
  if (kind === 'elite') {
    const elite = scaleEnemy(rng.pick(ELITE_CATALOG), floor, rng);
    return floor >= 7 && rng.chance(0.5)
      ? [elite, scaleEnemy(rng.pick(ENEMY_CATALOG.slice(0, 6)), floor, rng)]
      : [elite];
  }
  const count = floor <= 3 ? rng.weighted([[3, 1], [2, 2]])
    : floor <= 7 ? rng.weighted([[2, 1], [5, 2], [2, 3]])
    : rng.weighted([[1, 1], [5, 2], [4, 3]]);
  const pool = ENEMY_CATALOG.filter((e) => floor >= 4 || e.hp <= 37);
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(scaleEnemy(rng.pick(pool), floor, rng));
  return foes;
}

export function chooseIntent(enemy, rng) {
  // Avoid repeating a buff/debuff three turns running; attacks may repeat.
  let move = rng.weighted(enemy.moves.map((m) => [m[0], m]));
  if ((move[1] === 'buff' || move[1] === 'debuff') && enemy.lastMove === move[1]) {
    move = enemy.moves.find((m) => m[1] === 'attack') || move;
  }
  enemy.lastMove = move[1];
  enemy.intent = { kind: move[1], amount: move[2], hits: move[3] || 1 };
  return enemy.intent;
}

export function intentLabel(intent, enemyStr = 0, enemyWeak = 0) {
  if (!intent) return '…';
  if (intent.kind === 'attack') {
    let dmg = intent.amount + enemyStr;
    if (enemyWeak > 0) dmg = Math.floor(dmg * 0.75);
    return `⚔ Attack ${dmg}${intent.hits > 1 ? '×' + intent.hits : ''}`;
  }
  if (intent.kind === 'defend') return `🛡 Defend ${intent.amount}`;
  if (intent.kind === 'buff') return `⬆ Buff +${intent.amount} Str`;
  if (intent.kind === 'debuff') return `⬇ Weaken you ${intent.amount}`;
  if (intent.kind === 'poison') return `☠ Poison ${intent.amount}`;
  return intent.kind;
}
