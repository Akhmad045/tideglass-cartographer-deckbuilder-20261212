// main-game-loop-input.js — game state, run flow (map → rooms → rewards →
// boss → summary), mouse + keyboard input, localStorage save/continue,
// meta stats, floating damage numbers and sound wiring.

import { makeSeededRng, seedFromString } from './seeded-rng.js';
import { starterDeck, resolveCard, cardNeedsTarget, rollCardRewards } from './card-catalog-36-cards.js';
import { rollEncounter } from './enemy-catalog-intents.js';
import { rollRelic, rollPotion, potionById, relicById, hasRelic } from './relic-and-potion-catalog.js';
import { generateRunMap } from './run-map-branching-rooms.js';
import { startCombat, playCard, endPlayerTurn, usePotion, combatGoldReward } from './combat-engine-energy-block-status.js';
import { EVENT_CATALOG, applyEventChoice, shopStock } from './events-shop-rest-rewards.js';
import { sfx, toggleMusic, toggleSound } from './audio-synth-webaudio.js';
import * as R from './renderer-combat-map-panels.js';
import { applyScreenshotScene } from './screenshot-scenes-staged-states.js';

const params = new URLSearchParams(location.search);
const state = {
  screen: 'title', run: null, combat: null, combatKind: 'combat', selected: null,
  reward: null, shop: null, event: null, treasureRelic: null, pickMode: null,
  pickReturn: null, summary: null, overlay: null, toast: null, floaters: [],
  seed: params.get('seed') ? seedFromString(params.get('seed')) : Math.floor(Math.random() * 900000 + 100000),
  meta: loadJson('tideglass-meta', { runs: 0, wins: 0, bestFloor: 0 }),
  hasSave: !!loadJson('tideglass-save', null),
};
let rng = makeSeededRng(state.seed);
let toastTimer = null;

function loadJson(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function saveJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

export function newRun(seed) {
  state.seed = seed ?? Math.floor(Math.random() * 900000 + 100000);
  rng = makeSeededRng(state.seed);
  const map = generateRunMap(rng);
  state.run = {
    seed: state.seed, hp: 72, maxHp: 72, gold: 99, deck: starterDeck(),
    relics: [], potions: [null, null, null], map,
    currentNodeId: 'r0n0', floor: 1, kills: 0, startedAt: Date.now(),
  };
  state.meta.runs += 1;
  saveJson('tideglass-meta', state.meta);
  state.screen = 'map';
  saveRun();
  render();
}

function saveRun() {
  if (state.run && state.screen === 'map') {
    saveJson('tideglass-save', { run: state.run, seed: state.seed });
    state.hasSave = true;
  }
}

function continueRun() {
  const saved = loadJson('tideglass-save', null);
  if (!saved) return;
  state.run = saved.run;
  state.seed = saved.seed;
  rng = makeSeededRng(state.seed + state.run.floor * 7919);
  state.screen = 'map';
  render();
}

function toast(message) {
  state.toast = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.toast = null; render(); }, 3400);
}

function toMap(message) {
  state.screen = 'map';
  state.selected = null;
  state.pickMode = null;
  state.meta.bestFloor = Math.max(state.meta.bestFloor, state.run.floor);
  saveJson('tideglass-meta', state.meta);
  saveRun();
  if (message) toast(message);
  render();
}

function enterNode(nodeId) {
  const run = state.run;
  const node = run.map.nodes[nodeId];
  if (!node || !run.map.nodes[run.currentNodeId].next.includes(nodeId)) return;
  run.currentNodeId = nodeId;
  node.visited = true;
  run.floor = node.row + 1;
  state.selected = null;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    state.combatKind = node.type;
    state.combat = startCombat(run, rollEncounter(run.floor, node.type, rng), rng);
    state.screen = 'combat';
    sfx.endTurn();
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'shop') {
    state.shop = shopStock(run, rng);
    state.screen = 'shop';
  } else if (node.type === 'event') {
    state.event = rng.pick(EVENT_CATALOG);
    state.screen = 'event';
  } else if (node.type === 'treasure') {
    state.treasureRelic = rollRelic(rng, run.relics);
    state.screen = 'treasure';
  }
  render();
}

function gainRelic(relic) {
  if (!relic) return;
  state.run.relics.push(relic.id);
  if (relic.hook === 'maxHp') {
    state.run.maxHp += relic.value;
    state.run.hp += relic.value;
  }
  sfx.relic();
}

function finishCombat() {
  const run = state.run;
  const combat = state.combat;
  if (combat.over === 'lost') {
    state.summary = { won: false, kills: run.kills, minutes: minutesPlayed() };
    state.screen = 'summary';
    saveJson('tideglass-save', null);
    state.hasSave = false;
    sfx.defeat();
    render();
    return;
  }
  run.kills += combat.enemies.filter((e) => e.dead).length;
  const healAfter = hasRelic(run, 'healAfter');
  if (healAfter) run.hp = Math.min(run.maxHp, run.hp + healAfter.value);
  if (state.combatKind === 'boss') {
    state.meta.wins += 1;
    state.meta.bestFloor = 14;
    saveJson('tideglass-meta', state.meta);
    state.summary = { won: true, kills: run.kills, minutes: minutesPlayed() };
    state.screen = 'summary';
    saveJson('tideglass-save', null);
    state.hasSave = false;
    sfx.victory();
    render();
    return;
  }
  const gold = combatGoldReward(state.combatKind, run.floor, rng, run);
  run.gold += gold;
  let potion = null;
  const slot = run.potions.findIndex((p) => !p);
  if (slot >= 0 && rng.chance(state.combatKind === 'elite' ? 0.7 : 0.35)) {
    potion = rollPotion(rng);
    run.potions[slot] = potion.id;
  }
  let relic = null;
  if (state.combatKind === 'elite') {
    relic = rollRelic(rng, run.relics);
    gainRelic(relic);
  }
  const choices = hasRelic(run, 'rewardChoice') ? 4 : 3;
  state.reward = {
    gold, potion: potion ? potion.id : null, relic: relic ? relic.id : null,
    kind: state.combatKind,
    cards: rollCardRewards(rng, choices, state.combatKind === 'elite'),
  };
  state.screen = 'reward';
  sfx.coin();
  render();
}

const minutesPlayed = () => Math.max(1, Math.round((Date.now() - state.run.startedAt) / 60000));

function showEvents(events) {
  const combat = state.combat;
  state.floaters = [];
  for (const ev of events) {
    if (ev.type === 'damage' || ev.type === 'poisonTick') {
      const i = combat.enemies.indexOf(ev.target);
      state.floaters.push({ x: 500 + i * 260, y: 300, text: `-${ev.amount}`, color: '#ffd166' });
      sfx.hit();
    } else if (ev.type === 'playerDamage' && ev.amount > 0) {
      state.floaters.push({ x: 190, y: 320, text: `-${ev.amount}`, color: '#ff8c66' });
      sfx.hurt();
    } else if (ev.type === 'block') {
      state.floaters.push({ x: 190, y: 320, text: `🛡 +${ev.amount}`, color: '#aee7ff' });
      sfx.block();
    } else if (ev.type === 'heal') {
      state.floaters.push({ x: 190, y: 300, text: `+${ev.amount} ❤️`, color: '#b9fbc0' });
    } else if (ev.type === 'status') {
      const i = combat.enemies.indexOf(ev.target);
      state.floaters.push({ x: 500 + i * 260, y: 262, text: ev.label, color: '#d0aaff' });
    }
  }
}

function tryPlayCard(handIndex, targetEnemy = null) {
  const combat = state.combat;
  const instance = combat.piles.hand[handIndex];
  if (!instance) return;
  const card = resolveCard(instance);
  if (card.cost > combat.energy) { toast(`⚡ Not enough Energy for ${card.name} (costs ${card.cost})`); render(); return; }
  const alive = combat.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(card) && !targetEnemy && alive.length > 1) {
    state.selected = state.selected === handIndex ? null : handIndex;
    sfx.select();
    render();
    return;
  }
  const target = targetEnemy || alive[0] || null;
  state.selected = null;
  sfx.playCard();
  const events = playCard(state.run, combat, handIndex, target, rng);
  showEvents(events);
  if (combat.over) { setTimeout(finishCombat, 650); }
  render();
}

function doEndTurn() {
  if (state.screen !== 'combat' || state.combat.over) return;
  state.selected = null;
  sfx.endTurn();
  const events = endPlayerTurn(state.run, state.combat, rng);
  showEvents(events);
  if (state.combat.over) setTimeout(finishCombat, 750);
  render();
}

const actions = {
  'new-run': () => newRun(),
  'continue': continueRun,
  'title': () => { state.screen = 'title'; render(); },
  'help': () => { state.overlay = 'help'; render(); },
  'deck': () => { if (state.run) { state.overlay = 'deck'; render(); } },
  'close-overlay': () => { state.overlay = null; render(); },
  'music': () => toast(toggleMusic() ? '🎵 Music on' : '🎵 Music off') || render(),
  'sound': () => toast(toggleSound() ? '🔊 Sound on' : '🔇 Sound off') || render(),
  'end-turn': doEndTurn,
  'leave': () => toMap('You sail on from the market.'),
  'reward-skip': () => toMap('Deck stays lean. Onward!'),
  'pick-cancel': () => { state.pickMode = null; state.screen = state.pickReturn || 'map'; render(); },
  'treasure-take': () => {
    if (state.treasureRelic) { gainRelic(state.treasureRelic); toMap(`${state.treasureRelic.icon} Relic gained: ${state.treasureRelic.name}`); }
    else { state.run.gold += 60; sfx.coin(); toMap('🪙 +60 gold from the chest.'); }
  },
  'shop-relic': () => {
    const item = state.shop.relic;
    if (!item || item.sold) return;
    if (state.run.gold < item.price) { toast('🪙 Not enough gold'); render(); return; }
    state.run.gold -= item.price; item.sold = true; gainRelic(item.relic);
    toast(`${item.relic.icon} ${item.relic.name} is yours!`); render();
  },
  'shop-potion': () => {
    const item = state.shop.potion;
    const slot = state.run.potions.findIndex((p) => !p);
    if (item.sold) return;
    if (slot < 0) { toast('Potion slots are full (3)'); render(); return; }
    if (state.run.gold < item.price) { toast('🪙 Not enough gold'); render(); return; }
    state.run.gold -= item.price; item.sold = true;
    state.run.potions[slot] = item.potion.id; sfx.potion(); render();
  },
  'shop-remove': () => {
    if (state.shop.removed) return;
    if (state.run.gold < state.shop.removePrice) { toast('🪙 Not enough gold'); render(); return; }
    state.pickMode = 'remove'; state.pickReturn = 'shop'; state.screen = 'pick'; render();
  },
};

function handleAction(action) {
  const [name, arg] = action.split(/:(.*)/s).filter(Boolean);
  if (actions[name] && arg === undefined) return actions[name]();
  const run = state.run;
  if (name === 'node') enterNode(arg);
  else if (name === 'card') tryPlayCard(Number(arg));
  else if (name === 'enemy') {
    const enemy = state.combat.enemies.find((e) => e.uid === Number(arg));
    if (state.selected !== null && enemy) tryPlayCard(state.selected, enemy);
  } else if (name === 'potion') {
    const i = Number(arg);
    const pid = run.potions[i];
    if (pid && state.screen === 'combat') {
      run.potions[i] = null;
      sfx.potion();
      showEvents(usePotion(run, state.combat, potionById(pid)));
      toast(`${potionById(pid).icon} ${potionById(pid).name} used`);
      if (state.combat.over) setTimeout(finishCombat, 650);
      render();
    }
  } else if (name === 'reward-card') {
    const card = state.reward.cards[Number(arg)];
    run.deck.push({ ...card });
    sfx.select();
    toMap(`🃏 ${resolveCard(card).name} added to your deck (${run.deck.length} cards)`);
  } else if (name === 'shop-card') {
    const item = state.shop.cards[Number(arg)];
    if (item.sold) return;
    if (run.gold < item.price) { toast('🪙 Not enough gold'); render(); return; }
    run.gold -= item.price; item.sold = true;
    run.deck.push({ ...item.card });
    sfx.coin();
    toast(`🃏 ${resolveCard(item.card).name} added to your deck`);
    render();
  } else if (name === 'rest') {
    if (arg === 'heal') {
      const heal = Math.round(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      toMap(`🔥 Rested. Healed ${heal} HP.`);
    } else {
      state.pickMode = arg; state.pickReturn = 'rest'; state.screen = 'pick'; render();
    }
  } else if (name === 'pick-card') {
    const i = Number(arg);
    if (state.pickMode === 'upgrade') {
      if (run.deck[i].up) { toast('That card is already upgraded'); render(); return; }
      run.deck[i].up = true;
      const name2 = resolveCard(run.deck[i]).name;
      if (state.pickReturn === 'shop') { state.pickMode = null; state.screen = 'shop'; toast(`🛠 ${name2} upgraded`); render(); }
      else toMap(`🛠 ${name2} upgraded. Sharper charts, safer seas.`);
    } else if (state.pickMode === 'remove') {
      const [removed] = run.deck.splice(i, 1);
      if (state.pickReturn === 'shop') {
        run.gold -= state.shop.removePrice;
        state.shop.removed = true;
        state.pickMode = null; state.screen = 'shop';
        toast(`✂ Removed ${resolveCard(removed).name}`);
        render();
      } else toMap(`✂ Removed ${resolveCard(removed).name}. The deck breathes easier.`);
    }
  } else if (name === 'event') {
    const choice = state.event.choices[Number(arg)];
    const note = applyEventChoice(run, choice.effect, rng);
    sfx.select();
    toMap(note);
  }
}

function render() {
  const app = document.getElementById('app');
  let screen = '';
  if (state.screen === 'title') screen = R.renderTitle(state);
  else if (state.screen === 'map') screen = R.renderMap(state);
  else if (state.screen === 'combat') screen = R.renderCombat(state);
  else if (state.screen === 'reward') screen = R.renderReward(state);
  else if (state.screen === 'shop') screen = R.renderShop(state);
  else if (state.screen === 'rest') screen = R.renderRest(state);
  else if (state.screen === 'pick') screen = R.renderPickCard(state);
  else if (state.screen === 'event') screen = R.renderEvent(state);
  else if (state.screen === 'treasure') screen = R.renderTreasure(state);
  else if (state.screen === 'summary') screen = R.renderSummary(state);
  const overlay = state.overlay === 'help' ? R.renderHelp()
    : state.overlay === 'deck' && state.run ? R.renderDeckView(state) : '';
  app.innerHTML = R.renderTopBar(state) + screen + overlay +
    (state.toast ? `<div class="toast">${R.esc(state.toast)}</div>` : '');
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el) handleAction(el.dataset.action);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selected !== null) { state.selected = null; render(); }
    return;
  }
  if (e.key === 'h' || e.key === 'H') { state.overlay = state.overlay === 'help' ? null : 'help'; render(); return; }
  if (e.key === 'd' || e.key === 'D') {
    if (state.run) { state.overlay = state.overlay === 'deck' ? null : 'deck'; render(); }
    return;
  }
  if (state.screen !== 'combat' || state.overlay) return;
  if (e.key >= '1' && e.key <= '9') tryPlayCard(Number(e.key) - 1);
  else if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); doEndTurn(); }
});
addEventListener('resize', fitStage);

const shot = params.get('shot');
if (shot && applyScreenshotScene(state, shot)) {
  state.toast = null;
  state.shotMode = true;
} else if (params.get('autostart')) {
  newRun(state.seed);
}
fitStage();
render();
