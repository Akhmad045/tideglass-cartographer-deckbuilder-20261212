// card-catalog-36-cards.js — all 36 cards of Tideglass Cartographer:
// Attacks, Skills and Powers across starter/common/uncommon/rare, each with
// an upgraded (+) form. Effects are data; combat-engine interprets them.

const C = (id, name, cost, type, rarity, art, fx, up, flavor) =>
  ({ id, name, cost, type, rarity, art, fx, up, flavor });

export const CARD_CATALOG = [
  // ---- Starter deck cards ----
  C('chart_strike', 'Chart Strike', 1, 'Attack', 'starter', 'compass', { dmg: 7 }, { dmg: 10 }, 'Draw a line through them.'),
  C('canvas_guard', 'Canvas Guard', 1, 'Skill', 'starter', 'sail', { block: 6 }, { block: 9 }, 'Sailcloth stops more than wind.'),
  C('sounding_line', 'Sounding Line', 1, 'Skill', 'starter', 'rope', { block: 3, draw: 1 }, { block: 5, draw: 1 }, 'Know the depth before you dive.'),

  // ---- Common cards ----
  C('compass_jab', 'Compass Jab', 0, 'Attack', 'common', 'needle', { dmg: 3, draw: 1 }, { dmg: 5, draw: 1 }, 'North, by way of the ribs.'),
  C('reef_hook', 'Reef Hook', 1, 'Attack', 'common', 'hook', { dmg: 8, vuln: 1 }, { dmg: 11, vuln: 1 }, 'It catches. Then it tears.'),
  C('brine_splash', 'Brine Splash', 1, 'Attack', 'common', 'wave', { dmg: 4, aoe: 1, poison: 2 }, { dmg: 6, aoe: 1, poison: 3 }, 'Salt in every wound.'),
  C('tide_wall', 'Tide Wall', 1, 'Skill', 'common', 'wave', { block: 8 }, { block: 11 }, 'The sea itself says no.'),
  C('fair_wind', 'Fair Wind', 0, 'Skill', 'common', 'wind', { energy: 1, exhaust: 1 }, { energy: 2, exhaust: 1 }, 'Catch it or lose it.'),
  C('ink_cloud', 'Ink Cloud', 1, 'Skill', 'common', 'ink', { weak: 2 }, { weak: 3 }, 'Hard to aim at a shadow.'),
  C('barnacle_plate', 'Barnacle Plate', 1, 'Skill', 'common', 'shell', { block: 6, thorns: 2 }, { block: 9, thorns: 3 }, 'Bite back, slowly.'),
  C('kelp_snare', 'Kelp Snare', 1, 'Attack', 'common', 'kelp', { dmg: 5, weak: 1 }, { dmg: 8, weak: 1 }, 'The reef holds its own.'),
  C('deep_breath', 'Deep Breath', 1, 'Skill', 'common', 'bubble', { draw: 2 }, { draw: 3 }, 'Down is just another direction.'),
  C('salt_rations', 'Salt Rations', 1, 'Skill', 'common', 'ration', { heal: 4, exhaust: 1 }, { heal: 7, exhaust: 1 }, 'Tastes like survival.'),
  C('anchor_drop', 'Anchor Drop', 2, 'Attack', 'common', 'anchor', { dmg: 12 }, { dmg: 16 }, 'Gravity, delivered by chain.'),
  C('lantern_glare', 'Lantern Glare', 1, 'Skill', 'common', 'lantern', { vuln: 2 }, { vuln: 3 }, 'Nowhere left to hide.'),
  C('riptide', 'Riptide', 1, 'Attack', 'common', 'wave', { dmg: 4, hits: 2 }, { dmg: 6, hits: 2 }, 'It pulls twice.'),
  C('caulk_hull', 'Caulk the Hull', 1, 'Skill', 'common', 'hammer', { block: 4, draw: 1 }, { block: 7, draw: 1 }, 'Patch first, panic later.'),

  // ---- Uncommon cards ----
  C('maelstrom', 'Maelstrom', 2, 'Attack', 'uncommon', 'vortex', { dmg: 9, aoe: 1 }, { dmg: 13, aoe: 1 }, 'Everything circles the drain.'),
  C('star_fix', 'Star Fix', 1, 'Power', 'uncommon', 'star', { power: 'draw1' }, { power: 'draw1', draw: 1 }, 'The sky is a second chart.'),
  C('iron_tide', 'Iron Tide', 1, 'Power', 'uncommon', 'shell', { power: 'thorns3' }, { power: 'thorns4' }, 'Armour that answers.'),
  C('venom_chart', 'Venom Chart', 1, 'Skill', 'uncommon', 'vial', { poison: 5 }, { poison: 8 }, 'X marks the bloodstream.'),
  C('broadside', 'Broadside', 2, 'Attack', 'uncommon', 'cannon', { dmg: 8, hits: 2 }, { dmg: 11, hits: 2 }, 'Every gun, one argument.'),
  C('glass_harpoon', 'Glass Harpoon', 1, 'Attack', 'uncommon', 'harpoon', { dmg: 10, exhaust: 1 }, { dmg: 15, exhaust: 1 }, 'Beautiful. Single use.'),
  C('undertow', 'Undertow', 1, 'Attack', 'uncommon', 'wave', { dmg: 6, draw: 1 }, { dmg: 9, draw: 1 }, 'It drags answers up with it.'),
  C('foghorn', 'Foghorn', 1, 'Skill', 'uncommon', 'horn', { weak: 1, vuln: 1, aoe: 1 }, { weak: 2, vuln: 1, aoe: 1 }, 'The whole reef flinches.'),
  C('coral_armor', 'Coral Armour', 1, 'Power', 'uncommon', 'coral', { power: 'block3' }, { power: 'block4' }, 'It grows while you fight.'),
  C('treasure_sense', 'Treasure Sense', 0, 'Skill', 'uncommon', 'gem', { gold: 18, exhaust: 1 }, { gold: 30, exhaust: 1 }, 'You can smell doubloons.'),
  C('wave_rider', 'Wave Rider', 1, 'Skill', 'uncommon', 'wave', { block: 7, energy: 1 }, { block: 10, energy: 1 }, 'Ride it, do not fight it.'),
  C('leviathan_bait', 'Leviathan Bait', 2, 'Skill', 'uncommon', 'bait', { vuln: 3, poison: 3 }, { vuln: 4, poison: 5 }, 'Something bigger is coming.'),

  // ---- Rare cards ----
  C('sunken_meridian', 'Sunken Meridian', 3, 'Attack', 'rare', 'vortex', { dmg: 16, aoe: 1, vuln: 2 }, { dmg: 22, aoe: 1, vuln: 2 }, 'The line the world drowned on.'),
  C('tideglass_edge', 'Tideglass Edge', 2, 'Attack', 'rare', 'blade', { dmg: 14, draw: 2 }, { dmg: 19, draw: 2 }, 'Forged from a frozen wave.'),
  C('perfect_chart', 'Perfect Chart', 0, 'Skill', 'rare', 'map', { draw: 3, energy: 1, exhaust: 1 }, { draw: 4, energy: 1, exhaust: 1 }, 'Every reef, every current, known.'),
  C('admiral_gambit', "Admiral's Gambit", 1, 'Power', 'rare', 'star', { power: 'str2' }, { power: 'str3' }, 'Rank has its privileges.'),
  C('drowned_bell', 'Drowned Bell', 2, 'Skill', 'rare', 'bell', { poison: 6, weak: 1, aoe: 1 }, { poison: 9, weak: 2, aoe: 1 }, 'It tolls under the water.'),
  C('cartographer_mastery', "Cartographer's Mastery", 2, 'Power', 'rare', 'map', { power: 'energy1' }, { cost: 1, power: 'energy1' }, 'The map is finished. Sail it.'),
  C('final_bearing', 'Final Bearing', 2, 'Attack', 'rare', 'compass', { dmg: 20, exhaust: 1 }, { dmg: 28, exhaust: 1 }, 'One true line, straight through.'),
];

export const cardById = (id) => CARD_CATALOG.find((c) => c.id === id);

// A card instance in a deck: { id, up } — resolve to effective stats.
export function resolveCard(instance) {
  const base = cardById(instance.id);
  if (!instance.up) return { ...base, fx: { ...base.fx }, up: false };
  const fx = { ...base.fx, ...base.up };
  const cost = base.up.cost !== undefined ? base.up.cost : base.cost;
  delete fx.cost;
  return { ...base, cost, fx, up: true, name: base.name + '+' };
}

export function cardNeedsTarget(card) {
  const fx = card.fx;
  return !fx.aoe && (fx.dmg || fx.vuln || fx.weak || fx.poison);
}

export function describeCardFx(fx) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits ? '×' + fx.hits : ''} damage${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.power) parts.push(POWER_TEXT[fx.power] || fx.power);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const POWER_TEXT = {
  draw1: 'Power: draw +1 card each turn.',
  thorns3: 'Power: gain 3 Thorns.',
  thorns4: 'Power: gain 4 Thorns.',
  block3: 'Power: gain 3 Block each turn.',
  block4: 'Power: gain 4 Block each turn.',
  str2: 'Power: gain 2 Strength.',
  str3: 'Power: gain 3 Strength.',
  energy1: 'Power: gain +1 Energy each turn.',
};

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'chart_strike', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'canvas_guard', up: false });
  deck.push({ id: 'sounding_line', up: false });
  return deck;
}

export function rollCardRewards(rng, count, eliteBonus = false) {
  const pool = CARD_CATALOG.filter((c) => c.rarity !== 'starter');
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted(eliteBonus
      ? [[45, 'common'], [38, 'uncommon'], [17, 'rare']]
      : [[62, 'common'], [30, 'uncommon'], [8, 'rare']]);
    const card = rng.pick(pool.filter((c) => c.rarity === rarity));
    if (!picks.some((p) => p.id === card.id)) picks.push({ id: card.id, up: false });
  }
  return picks;
}
