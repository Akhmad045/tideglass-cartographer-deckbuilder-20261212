// events-shop-rest-rewards.js — mystery events with real choices, shop
// pricing, rest-site options and post-combat reward assembly.

import { rollCardRewards, cardById } from './card-catalog-36-cards.js';
import { rollPotion, rollRelic, hasRelic } from './relic-and-potion-catalog.js';

export const EVENT_CATALOG = [
  {
    id: 'drowned_library', title: 'The Drowned Library', icon: '📚',
    text: 'Waterlogged charts drift between shelves. One page still glows with dry ink — a route no living sailor has sailed.',
    choices: [
      { label: 'Study the glowing chart', detail: 'Gain a rare card, lose 6 HP', effect: 'rareCardHurt' },
      { label: 'Take the dry pages', detail: 'Gain 45 gold', effect: 'gold45' },
      { label: 'Leave it to the sea', detail: 'Heal 8 HP', effect: 'heal8' },
    ],
  },
  {
    id: 'ghost_merchant', title: 'The Ghost Merchant', icon: '👻',
    text: 'A translucent trader polishes coins that no longer exist. "One memory," she whispers, "for one treasure."',
    choices: [
      { label: 'Trade a memory', detail: 'Remove a random card, gain a relic', effect: 'removeForRelic' },
      { label: 'Buy her lantern oil', detail: 'Pay 30 gold, gain a potion', effect: 'buyPotion' },
      { label: 'Sail on', detail: 'Nothing happens', effect: 'nothing' },
    ],
  },
  {
    id: 'singing_reef', title: 'The Singing Reef', icon: '🎵',
    text: 'The coral hums in harmony. Sailors who listen too long forget their own names — but remember every current.',
    choices: [
      { label: 'Listen to the whole song', detail: 'Upgrade a random card, lose 5 HP', effect: 'upgradeHurt' },
      { label: 'Hum along briefly', detail: 'Heal 12 HP', effect: 'heal12' },
    ],
  },
  {
    id: 'sunken_shrine', title: 'Shrine of the Tide Mother', icon: '🌊',
    text: 'Offerings of pearls circle a statue with too many arms. The water here is warm, and strangely kind.',
    choices: [
      { label: 'Offer 40 gold', detail: '+8 Max HP', effect: 'offerMaxHp' },
      { label: 'Bathe in the warm water', detail: 'Heal 18 HP', effect: 'heal18' },
      { label: 'Steal the pearls', detail: 'Gain 70 gold, lose 10 HP', effect: 'stealPearls' },
    ],
  },
  {
    id: 'bottled_message', title: 'A Message in a Bottle', icon: '🍾',
    text: '"Whoever charts this," it reads, "the Admiral fears the bell." Inside the bottle: a cork, a coin, and a second, smaller bottle.',
    choices: [
      { label: 'Open the smaller bottle', detail: 'Gain a random potion and 20 gold', effect: 'potionGold' },
      { label: 'Follow the warning', detail: 'Upgrade a random card', effect: 'upgrade' },
    ],
  },
];

export function applyEventChoice(run, effect, rng) {
  const notes = [];
  const hurt = (n) => { run.hp = Math.max(1, run.hp - n); notes.push(`Lost ${n} HP.`); };
  const heal = (n) => { run.hp = Math.min(run.maxHp, run.hp + n); notes.push(`Healed ${n} HP.`); };
  const randomUpgradable = () => {
    const pool = run.deck.filter((c) => !c.up);
    return pool.length ? rng.pick(pool) : null;
  };
  switch (effect) {
    case 'rareCardHurt': {
      const [card] = rollCardRewards(rng, 1, true);
      run.deck.push(card); hurt(6);
      notes.push('A powerful chart joins your deck.');
      break;
    }
    case 'gold45': run.gold += 45; notes.push('Gained 45 gold.'); break;
    case 'heal8': heal(8); break;
    case 'heal12': heal(12); break;
    case 'heal18': heal(18); break;
    case 'removeForRelic': {
      if (run.deck.length > 5) {
        const i = rng.int(0, run.deck.length - 1);
        run.deck.splice(i, 1);
        notes.push('A memory (and a card) is gone.');
      }
      const relic = rollRelic(rng, run.relics);
      if (relic) { run.relics.push(relic.id); notes.push(`Gained relic: ${relic.name}.`); }
      break;
    }
    case 'buyPotion':
      if (run.gold >= 30) { run.gold -= 30; givePotion(run, rng, notes); }
      else notes.push('Not enough gold.');
      break;
    case 'upgradeHurt': { const c = randomUpgradable(); if (c) c.up = true; hurt(5); notes.push('A card is upgraded.'); break; }
    case 'upgrade': { const c = randomUpgradable(); if (c) c.up = true; notes.push('A card is upgraded.'); break; }
    case 'offerMaxHp':
      if (run.gold >= 40) { run.gold -= 40; run.maxHp += 8; run.hp += 8; notes.push('+8 Max HP.'); }
      else notes.push('Not enough gold.');
      break;
    case 'stealPearls': run.gold += 70; hurt(10); notes.push('Gained 70 gold. The statue watches.'); break;
    case 'potionGold': givePotion(run, rng, notes); run.gold += 20; notes.push('Gained 20 gold.'); break;
    default: notes.push('You sail on.');
  }
  return notes.join(' ');
}

function givePotion(run, rng, notes) {
  const slot = run.potions.findIndex((p) => !p);
  const potion = rollPotion(rng);
  if (slot >= 0) { run.potions[slot] = potion.id; notes.push(`Gained potion: ${potion.name}.`); }
  else notes.push('Potion slots full — left behind.');
}

export function shopStock(run, rng) {
  const discount = hasRelic(run, 'shopDiscount') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollCardRewards(rng, 5).map((c) => ({
    kind: 'card', card: c,
    price: price(c.id && rollPriceFor(c, rng)),
  }));
  const relic = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relic ? { kind: 'relic', relic, price: price(rng.int(140, 180)) } : null,
    potion: { kind: 'potion', potion: rollPotion(rng), price: price(rng.int(45, 65)) },
    removePrice: price(75),
  };
}

function rollPriceFor(cardInstance, rng) {
  const rarityPrice = { common: [45, 65], uncommon: [70, 95], rare: [130, 170] };
  // rarity looked up by caller data embedded on instance when available
  const band = rarityPrice[cardById(cardInstance.id).rarity] || rarityPrice.common;
  return rng.int(band[0], band[1]);
}

export function restOptions(run) {
  return [
    { id: 'heal', icon: '🔥', label: 'Rest by the fire', detail: `Heal ${Math.round(run.maxHp * 0.3)} HP (30% of max)` },
    { id: 'upgrade', icon: '🛠', label: 'Sharpen a chart', detail: 'Upgrade a card in your deck' },
    { id: 'remove', icon: '✂', label: 'Burn a bad chart', detail: 'Remove a card from your deck' },
  ];
}
