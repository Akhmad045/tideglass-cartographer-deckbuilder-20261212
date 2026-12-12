// combat-engine-energy-block-status.js — turn-based card combat: energy,
// block, Vulnerable/Weak/Poison/Strength/Thorns, powers, enemy intents
// resolving, win/lose detection. Pure logic (no DOM) so it is unit-tested.

import { resolveCard } from './card-catalog-36-cards.js';
import { chooseIntent } from './enemy-catalog-intents.js';
import { newPiles, drawCards, discardHand, playFromHand } from './deck-piles-draw-discard-exhaust.js';
import { hasRelic } from './relic-and-potion-catalog.js';

export function startCombat(run, enemies, rng) {
  const combat = {
    enemies, piles: newPiles(run.deck, rng),
    energy: 3, maxEnergy: 3, block: 0, str: 0, thorns: 0,
    vuln: 0, weak: 0, poison: 0, powers: [], turn: 0,
    cardsPlayedThisTurn: 0, log: [], over: null, // 'won' | 'lost'
  };
  const startBlock = hasRelic(run, 'startBlock');
  if (startBlock) combat.block += startBlock.value;
  const startStr = hasRelic(run, 'startStr');
  if (startStr) combat.str += startStr.value;
  const startThorns = hasRelic(run, 'startThorns');
  if (startThorns) combat.thorns += startThorns.value;
  const startPoison = hasRelic(run, 'startPoison');
  if (startPoison) for (const e of enemies) e.poison += startPoison.value;
  for (const e of enemies) chooseIntent(e, rng);
  beginPlayerTurn(run, combat, rng);
  const firstDraw = hasRelic(run, 'firstDraw');
  if (firstDraw) drawCards(combat.piles, firstDraw.value, rng);
  const startEnergy = hasRelic(run, 'startEnergy');
  if (startEnergy) combat.energy += startEnergy.value;
  return combat;
}

export function beginPlayerTurn(run, combat, rng) {
  combat.turn += 1;
  combat.cardsPlayedThisTurn = 0;
  combat.block = combat.turn === 1 ? combat.block : 0;
  combat.maxEnergy = 3 + (combat.powers.includes('energy1') ? 1 : 0);
  combat.energy = combat.maxEnergy;
  if (combat.powers.includes('block3')) combat.block += 3;
  if (combat.powers.includes('block4')) combat.block += 4;
  const draw = 5 + (combat.powers.includes('draw1') ? 1 : 0);
  drawCards(combat.piles, draw, rng);
  combat.log.push(`— Turn ${combat.turn}: draw ${draw}, energy ${combat.energy} —`);
}

export function damageEnemy(combat, enemy, rawAmount, events) {
  let amount = rawAmount;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({ type: 'damage', target: enemy, amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    events.push({ type: 'kill', target: enemy });
    combat.log.push(`${enemy.name} is defeated!`);
  }
  return dealt;
}

export function damagePlayer(run, combat, rawAmount, events, source) {
  const blocked = Math.min(combat.block, rawAmount);
  combat.block -= blocked;
  const dealt = rawAmount - blocked;
  run.hp -= dealt;
  events.push({ type: 'playerDamage', amount: dealt, blocked, source });
  if (source && combat.thorns > 0 && !source.dead) {
    damageEnemy(combat, source, combat.thorns, events);
    combat.log.push(`Thorns deal ${combat.thorns} to ${source.name}.`);
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = 'lost'; }
  return dealt;
}

export function playCard(run, combat, handIndex, targetEnemy, rng) {
  const events = [];
  const instance = combat.piles.hand[handIndex];
  if (!instance || combat.over) return events;
  const card = resolveCard(instance);
  if (card.cost > combat.energy) { events.push({ type: 'noEnergy', card }); return events; }
  combat.energy -= card.cost;
  playFromHand(combat.piles, handIndex, !!card.fx.exhaust);
  combat.cardsPlayedThisTurn += 1;
  const fx = card.fx;
  const targets = fx.aoe ? combat.enemies.filter((e) => !e.dead)
    : targetEnemy ? [targetEnemy] : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    let dmg = fx.dmg + combat.str;
    if (combat.weak > 0) dmg = Math.floor(dmg * 0.75); // Weak: -25% damage dealt
    for (const t of targets) for (let h = 0; h < hits; h++) {
      if (!t.dead) damageEnemy(combat, t, dmg, events);
    }
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.vuln) { t.vuln += fx.vuln; events.push({ type: 'status', target: t, label: `Vulnerable ${t.vuln}` }); }
    if (fx.weak) { t.weak += fx.weak; events.push({ type: 'status', target: t, label: `Weak ${t.weak}` }); }
    if (fx.poison) { t.poison += fx.poison; events.push({ type: 'status', target: t, label: `Poison ${t.poison}` }); }
  }
  if (fx.block) { combat.block += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.draw) drawCards(combat.piles, fx.draw, rng);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.gold) { run.gold += fx.gold; events.push({ type: 'gold', amount: fx.gold }); }
  if (fx.power) {
    combat.powers.push(fx.power);
    if (fx.power === 'str2') combat.str += 2;
    if (fx.power === 'str3') combat.str += 3;
    if (fx.power === 'thorns3') combat.thorns += 3;
    if (fx.power === 'thorns4') combat.thorns += 4;
    events.push({ type: 'power', label: card.name });
  }
  if (hasRelic(run, 'inkwell') && combat.cardsPlayedThisTurn % 3 === 0) {
    drawCards(combat.piles, 1, rng);
    combat.log.push('Bottomless Inkwell: draw 1.');
  }
  combat.log.push(`Played ${card.name}.`);
  checkCombatEnd(combat);
  return events;
}

export function usePotion(run, combat, potion, events = []) {
  const fx = potion.fx;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.block) combat.block += fx.block;
  if (fx.str) combat.str += fx.str;
  if (fx.dmg) for (const e of combat.enemies.filter((x) => !x.dead)) damageEnemy(combat, e, fx.dmg, events);
  if (fx.poison) for (const e of combat.enemies.filter((x) => !x.dead)) e.poison += fx.poison;
  combat.log.push(`Used ${potion.name}.`);
  checkCombatEnd(combat);
  return events;
}

export function endPlayerTurn(run, combat, rng) {
  const events = [];
  discardHand(combat.piles);
  // Poison ticks on enemies at the end of the player turn.
  for (const e of combat.enemies) {
    if (!e.dead && e.poison > 0) {
      e.hp -= e.poison;
      events.push({ type: 'poisonTick', target: e, amount: e.poison });
      combat.log.push(`Poison deals ${e.poison} to ${e.name}.`);
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) { e.dead = true; e.hp = 0; events.push({ type: 'kill', target: e }); }
    }
  }
  checkCombatEnd(combat);
  if (combat.over) return events;
  // Enemies act on their telegraphed intents.
  for (const e of combat.enemies) {
    if (e.dead || combat.over) continue;
    e.block = 0;
    const intent = e.intent;
    if (intent.kind === 'attack') {
      let dmg = intent.amount + e.str;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < intent.hits; h++) {
        if (combat.over) break;
        damagePlayer(run, combat, dmg, events, e);
      }
      combat.log.push(`${e.name} attacks for ${dmg}${intent.hits > 1 ? '×' + intent.hits : ''}.`);
    } else if (intent.kind === 'defend') {
      e.block += intent.amount;
      combat.log.push(`${e.name} defends (+${intent.amount} Block).`);
    } else if (intent.kind === 'buff') {
      e.str += intent.amount;
      combat.log.push(`${e.name} buffs (+${intent.amount} Strength).`);
    } else if (intent.kind === 'debuff') {
      combat.weak += intent.amount;
      combat.log.push(`${e.name} weakens you (${intent.amount}).`);
    } else if (intent.kind === 'poison') {
      combat.poison += intent.amount;
      combat.log.push(`${e.name} poisons you (${intent.amount}).`);
    }
    if (e.vuln > 0) e.vuln -= 1;
    if (e.weak > 0) e.weak -= 1;
    chooseIntent(e, rng);
  }
  checkCombatEnd(combat);
  if (combat.over) return events;
  // Player poison ticks, then a fresh turn.
  if (combat.poison > 0) {
    run.hp -= combat.poison;
    events.push({ type: 'playerPoison', amount: combat.poison });
    combat.poison = Math.max(0, combat.poison - 1);
    if (run.hp <= 0) { run.hp = 0; combat.over = 'lost'; return events; }
  }
  if (combat.weak > 0) combat.weak -= 1;
  beginPlayerTurn(run, combat, rng);
  return events;
}

export function checkCombatEnd(combat) {
  if (!combat.over && combat.enemies.every((e) => e.dead)) combat.over = 'won';
  return combat.over;
}

export function combatGoldReward(kind, floor, rng, run) {
  let gold = kind === 'boss' ? 120 : kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26) + floor;
  const bonus = hasRelic(run, 'goldBonus');
  if (bonus) gold = Math.round(gold * (1 + bonus.value));
  return gold;
}
