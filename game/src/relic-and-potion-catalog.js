// relic-and-potion-catalog.js — 12 relics with real combat/run hooks and
// 6 potions (3 slots). Relic hooks are read by combat-engine and main loop.

export const RELIC_CATALOG = [
  { id: 'tideglass_lens', name: 'Tideglass Lens', icon: '🔭', text: 'Start each combat with 6 Block.', hook: 'startBlock', value: 6 },
  { id: 'brass_compass', name: 'Brass Compass', icon: '🧭', text: 'Draw +1 card on turn 1 of each combat.', hook: 'firstDraw', value: 1 },
  { id: 'storm_lantern', name: 'Storm Lantern', icon: '🏮', text: 'Start each combat with 1 Strength.', hook: 'startStr', value: 1 },
  { id: 'pearl_purse', name: 'Pearl Purse', icon: '👛', text: 'Gain 25% more gold from combat.', hook: 'goldBonus', value: 0.25 },
  { id: 'coral_heart', name: 'Coral Heart', icon: '🪸', text: '+12 Max HP. Heal 12 now.', hook: 'maxHp', value: 12 },
  { id: 'sailors_knot', name: "Sailor's Knot", icon: '🪢', text: 'Start each combat with +1 Energy.', hook: 'startEnergy', value: 1 },
  { id: 'venom_vial', name: 'Venom Vial', icon: '🧪', text: 'All enemies start combat with 3 Poison.', hook: 'startPoison', value: 3 },
  { id: 'anchor_charm', name: 'Anchor Charm', icon: '⚓', text: 'Heal 4 HP after each combat.', hook: 'healAfter', value: 4 },
  { id: 'merchants_seal', name: "Merchant's Seal", icon: '🪙', text: 'Shop prices are 20% cheaper.', hook: 'shopDiscount', value: 0.2 },
  { id: 'thorn_crown', name: 'Thorn Crown', icon: '👑', text: 'Start each combat with 2 Thorns.', hook: 'startThorns', value: 2 },
  { id: 'inkwell', name: 'Bottomless Inkwell', icon: '🖋', text: 'Every 3rd card you play each turn draws 1.', hook: 'inkwell', value: 1 },
  { id: 'golden_sextant', name: 'Golden Sextant', icon: '✨', text: 'Card rewards offer 4 choices instead of 3.', hook: 'rewardChoice', value: 4 },
];

export const relicById = (id) => RELIC_CATALOG.find((r) => r.id === id);
export const hasRelic = (run, hook) => run.relics.map(relicById).find((r) => r && r.hook === hook);

export function rollRelic(rng, ownedIds) {
  const pool = RELIC_CATALOG.filter((r) => !ownedIds.includes(r.id));
  return pool.length ? rng.pick(pool) : null;
}

export const POTION_CATALOG = [
  { id: 'healing_draught', name: 'Healing Draught', icon: '🧴', color: '#ff5d73', text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'energy_tonic', name: 'Energy Tonic', icon: '⚡', color: '#ffd166', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'blast_flask', name: 'Blast Flask', icon: '💥', color: '#ff8c42', text: 'Deal 12 damage to ALL enemies.', fx: { dmg: 12, aoe: 1 } },
  { id: 'iron_brew', name: 'Iron Brew', icon: '🛡', color: '#8ecae6', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'might_elixir', name: 'Might Elixir', icon: '💪', color: '#c77dff', text: 'Gain 2 Strength.', fx: { str: 2 } },
  { id: 'venom_flask', name: 'Venom Flask', icon: '☠', color: '#80ed99', text: 'Apply 7 Poison to ALL enemies.', fx: { poison: 7, aoe: 1 } },
];

export const potionById = (id) => POTION_CATALOG.find((p) => p.id === id);
export const rollPotion = (rng) => rng.pick(POTION_CATALOG);
