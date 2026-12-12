// renderer-combat-map-panels.js — every screen as HTML: title, branching
// map, combat (hand of cards, energy orb, enemy intents), card rewards,
// shop, rest site, events, treasure, victory/defeat summary, help, deck view.

import { resolveCard, describeCardFx } from './card-catalog-36-cards.js';
import { intentLabel } from './enemy-catalog-intents.js';
import { relicById, potionById } from './relic-and-potion-catalog.js';
import { ROOM_TYPES } from './run-map-branching-rooms.js';
import { enemyArtSvg, cardArtHtml } from './card-and-enemy-art-svg.js';
import { pileCounts } from './deck-piles-draw-discard-exhaust.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(instance, opts = {}) {
  const card = resolveCard(instance);
  const classes = ['card', `rarity-${card.rarity}`, `type-${card.type}`];
  if (opts.big) classes.push('big');
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}"` : '';
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<div class="${classes.join(' ')}"${style}${action} title="${esc(card.name)} — ${esc(describeCardFx(card.fx))}">
    <div class="cost-orb">${card.cost}</div>${key}
    <div class="card-name">${esc(card.name)}</div>
    ${cardArtHtml(card)}
    <div class="type-ribbon">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}</div>
    <div class="card-text">${esc(describeCardFx(card.fx))}</div>
    <div class="card-flavor">“${esc(card.flavor)}”</div></div>`;
}

export function renderTopBar(state) {
  const run = state.run;
  const hpPct = run ? Math.max(0, run.hp / run.maxHp * 100) : 100;
  const relics = run ? run.relics.map((id) => {
    const r = relicById(id);
    return `<div class="relic-chip" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</div>`;
  }).join('') : '';
  return `<div id="topbar">
    <div class="logo">🧭 Tideglass Cartographer<small>ROGUELIKE DECKBUILDER</small></div>
    ${run ? `<div class="hp-wrap"><span style="font-size:19px">❤️</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div>
      <div class="hp-text">${run.hp} / ${run.maxHp} HP</div></div></div>
    <div class="stat-chip">🪙 ${run.gold} gold</div>
    <div class="stat-chip">⛵ Floor ${run.floor} / 14</div>
    <button class="icon-btn" data-action="deck">🂠 Deck (${run.deck.length})</button>` : ''}
    <div class="relic-row">${relics}</div>
    <button class="icon-btn" data-action="music" title="Toggle music">🎵</button>
    <button class="icon-btn" data-action="sound" title="Toggle sound">🔊</button>
    <button class="icon-btn" data-action="help" title="How to play (H)">❓ Help</button>
  </div>`;
}

const seaBgPlain = `<div class="sea-bg"><div class="sun"></div></div>`;
const seaBg = `<div class="sea-bg"><div class="sun"></div>
  <div class="island" style="left:40px"></div>
  <div class="island" style="right:60px;width:420px;opacity:.6"></div>
  <div class="wave-lines"></div></div>`;

export function renderTitle(state) {
  const meta = state.meta;
  return `${seaBg}<div class="panel-screen" id="title-screen">
    <div class="title-heroes">
      <div>${enemyArtSvg('crab')}</div>
      <div class="hero-main">${enemyArtSvg('cartographer')}</div>
      <div>${enemyArtSvg('octopus')}</div>
    </div>
    <h1>Tideglass<br>Cartographer</h1>
    <p class="tagline">The archipelago drowned, but its charts still fight. Build a deck of
      tides, currents and living maps, sail a branching sea of 14 rooms, and face the
      <b>Admiral of the Sunken Meridian</b>. Every run is different — every card you take
      changes the voyage.</p>
    <div style="display:flex;gap:16px">
      <button class="big-btn gold" data-action="new-run">⛵ New Run</button>
      ${state.hasSave ? '<button class="big-btn" data-action="continue">▶ Continue Run</button>' : ''}
      <button class="big-btn" data-action="help">❓ How to Play</button>
    </div>
    <div class="meta-line">Seed ${state.seed} · 36 cards · 12 relics · 6 potions · elites, shops, rests &amp; events
      ${meta.runs ? ` · Runs ${meta.runs} · Victories ${meta.wins} · Best floor ${meta.bestFloor}` : ''}</div>
  </div>`;
}

export function nodePosition(node) {
  // Map area: x by column, y by row (harbour at bottom, boss at top).
  const x = 440 + node.col * 160;
  const y = 706 - node.row * 47;
  return { x, y };
}

export function renderMap(state) {
  const { run } = state;
  const map = run.map;
  const reachable = new Set(map.nodes[run.currentNodeId].next);
  let lines = '';
  for (const node of Object.values(map.nodes)) {
    const a = nodePosition(node);
    for (const nextId of node.next) {
      const b = nodePosition(map.nodes[nextId]);
      const hot = node.id === run.currentNodeId;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${hot ? '#80ed99' : 'rgba(234,246,246,.4)'}" stroke-width="${hot ? 5 : 3}"
        stroke-dasharray="${hot ? '0' : '7 7'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = Object.values(map.nodes).map((node) => {
    const p = nodePosition(node);
    const room = ROOM_TYPES[node.type];
    const cls = ['map-node'];
    if (node.type === 'boss') cls.push('boss-node');
    if (node.visited) cls.push('visited');
    if (node.id === run.currentNodeId) cls.push('current');
    if (reachable.has(node.id)) cls.push('reachable');
    const action = reachable.has(node.id) ? ` data-action="node:${node.id}"` : '';
    return `<div class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px;background:radial-gradient(circle at 35% 30%, #fff8e7, ${room.color})"
      ${action} title="${room.label} — floor ${node.row + 1}">${room.icon}<span class="node-label">${room.label}</span></div>`;
  }).join('');
  const legend = Object.values(ROOM_TYPES).map((r) => `${r.icon} ${r.label}`).join('<br>');
  return `${seaBgPlain}<div id="map-wrap">
    <svg width="1280" height="746" style="position:absolute;inset:0">${lines}</svg>
    <div id="map-title"><h2>🧭 Chart Your Course</h2>
      <p>Choose a glowing room. The chart ends at the Admiral — floor 14.<br>
      Your deck: ${run.deck.length} cards · Relics: ${run.relics.length} · Gold: ${run.gold}</p></div>
    <div id="map-legend"><b>Rooms</b><br>${legend}</div>
    ${nodes}</div>`;
}

function statusChips(entity, isPlayer, combat) {
  const chips = [];
  const block = isPlayer ? combat.block : entity.block;
  if (block > 0) chips.push(`<span class="status-chip block">🛡 Block ${block}</span>`);
  const str = isPlayer ? combat.str : entity.str;
  if (str) chips.push(`<span class="status-chip str">💪 Strength ${str}</span>`);
  if (isPlayer && combat.thorns) chips.push(`<span class="status-chip thorns">🌵 Thorns ${combat.thorns}</span>`);
  const vuln = isPlayer ? combat.vuln : entity.vuln;
  if (vuln) chips.push(`<span class="status-chip vuln">🎯 Vulnerable ${vuln}</span>`);
  const weak = isPlayer ? combat.weak : entity.weak;
  if (weak) chips.push(`<span class="status-chip weak">⬇ Weak ${weak}</span>`);
  const poison = isPlayer ? combat.poison : entity.poison;
  if (poison) chips.push(`<span class="status-chip poison">☠ Poison ${poison}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function renderCombat(state) {
  const { run, combat } = state;
  const piles = pileCounts(combat.piles);
  const enemies = combat.enemies;
  const slots = enemies.length === 1 ? [760] : enemies.length === 2 ? [560, 880] : [440, 700, 960];
  const isBoss = enemies.some((e) => e.id === 'admiral_sunken_meridian');
  const enemyHtml = enemies.map((e, i) => {
    const left = isBoss ? 700 : slots[i];
    const targetable = state.selected !== null && !e.dead;
    return `<div class="fighter ${isBoss ? 'boss' : ''} ${e.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
      style="left:${left}px" ${targetable ? `data-action="enemy:${e.uid}"` : ''}>
      ${e.dead ? '<div class="intent-banner defend">💀 Defeated</div>'
        : `<div class="intent-banner ${e.intent.kind}">${intentLabel(e.intent, e.str, e.weak)}</div>`}
      ${enemyArtSvg(e.art)}
      <div class="fighter-name">${esc(e.name)}</div>
      <div class="fighter-hp"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <span>❤️ ${e.hp} / ${e.maxHp}</span></div>
      ${statusChips(e, false, combat)}</div>`;
  }).join('');

  const hand = combat.piles.hand;
  const handHtml = hand.map((instance, i) => {
    const card = resolveCard(instance);
    const mid = (hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(instance, {
      action: `card:${i}`, keyHint: i + 1,
      selected: state.selected === i,
      unplayable: card.cost > combat.energy,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}`,
    });
  }).join('');

  const potions = run.potions.map((pid, i) => pid
    ? `<div class="potion-slot filled" data-action="potion:${i}" title="${esc(potionById(pid).name)}: ${esc(potionById(pid).text)}">${potionById(pid).icon}</div>`
    : '<div class="potion-slot" title="Empty potion slot">·</div>').join('');

  const floaters = (state.floaters || []).map((f) =>
    `<div class="float-num ${state.shotMode ? 'static' : ''}" style="left:${f.x}px;top:${f.y}px;color:${f.color}">${esc(f.text)}</div>`).join('');

  return `${seaBg}<div id="combat-scene">
    <div id="turn-banner">${isBoss ? '👑 BOSS — ' : ''}Turn ${combat.turn} · Floor ${run.floor}</div>
    <div id="combat-log">${combat.log.slice(-6).map(esc).join('<br>')}</div>
    <div class="fighter player" style="left:64px">
      <div class="intent-banner defend">🧭 You — Cartographer</div>
      ${enemyArtSvg('cartographer')}
      <div class="fighter-name">Tideglass Cartographer</div>
      <div class="fighter-hp"><div class="fill" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
        <span>❤️ ${run.hp} / ${run.maxHp}</span></div>
      ${statusChips(null, true, combat)}</div>
    ${enemyHtml}
    ${state.selected !== null ? '<div id="target-hint">◎ Choose a target enemy (Esc to cancel)</div>' : ''}
    <div id="combat-bottom">
      <div id="energy-orb"><div class="energy-num">${combat.energy}/${combat.maxEnergy}</div>
        <div class="energy-label">⚡ ENERGY</div></div>
      <div class="potion-row">${potions}</div>
      <div id="hand">${handHtml}</div>
      <div class="piles-box">
        <div class="pile"><div class="pile-icon">🂠</div><div class="pile-count">${piles.draw}</div><div class="pile-label">DRAW PILE</div></div>
        <div class="pile"><div class="pile-icon">♻️</div><div class="pile-count">${piles.discard}</div><div class="pile-label">DISCARD</div></div>
        <div class="pile"><div class="pile-icon">🔥</div><div class="pile-count">${piles.exhaust}</div><div class="pile-label">EXHAUST</div></div>
      </div>
      <button id="end-turn-btn" data-action="end-turn">End Turn ⏭<small>press E or Space · enemies then act on their intents</small></button>
    </div>${floaters}</div>`;
}

export function renderReward(state) {
  const r = state.reward;
  const cards = r.cards.map((c, i) => cardHtml(c, { big: true, action: `reward-card:${i}` })).join('');
  return `${seaBgPlain}<div class="panel-screen">
    <h2>🏆 Victory! Choose a Card</h2>
    <div class="loot-row"><div class="loot-chip">🪙 +${r.gold} gold</div>
      ${r.potion ? `<div class="loot-chip">${potionById(r.potion).icon} ${esc(potionById(r.potion).name)}</div>` : ''}
      ${r.relic ? `<div class="loot-chip">${relicById(r.relic).icon} Relic: ${esc(relicById(r.relic).name)}</div>` : ''}</div>
    <div class="choice-row">${cards}</div>
    <button class="big-btn coral" data-action="reward-skip">Skip — keep my deck lean (${state.run.deck.length} cards)</button>
  </div>`;
}

export function renderShop(state) {
  const shop = state.shop;
  const run = state.run;
  const cards = shop.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.card, { action: `shop-card:${i}` })}
      <div class="price-tag ${run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`).join('');
  const relic = shop.relic ? `<div class="option-card ${shop.relic.sold ? 'shop-item sold' : ''}" data-action="shop-relic" style="width:250px">
      <div class="opt-icon">${shop.relic.relic.icon}</div><h3>${esc(shop.relic.relic.name)}</h3>
      <p>${esc(shop.relic.relic.text)}</p>
      <div class="price-tag ${run.gold < shop.relic.price ? 'cant' : ''}">🪙 ${shop.relic.price}</div></div>` : '';
  return `${seaBgPlain}<div class="panel-screen">
    <h2>🪙 The Floating Market</h2>
    <p class="subtitle">“Charts, charms and bottled courage, cartographer.” You have <b>${run.gold} gold</b>.</p>
    <div class="shop-grid">${cards}${relic}</div>
    <div style="display:flex;gap:14px">
      <button class="big-btn" data-action="shop-potion" ${shop.potion.sold ? 'disabled' : ''}>
        ${shop.potion.potion.icon} ${esc(shop.potion.potion.name)} — 🪙 ${shop.potion.price}</button>
      <button class="big-btn" data-action="shop-remove" ${shop.removed ? 'disabled' : ''}>
        ✂ Remove a card — 🪙 ${shop.removePrice}</button>
      <button class="big-btn gold" data-action="leave">⛵ Sail On</button>
    </div></div>`;
}

export function renderRest(state) {
  if (state.pickMode) return renderPickCard(state);
  const heal = Math.round(state.run.maxHp * 0.3);
  return `${seaBgPlain}<div class="panel-screen">
    <h2>🔥 A Quiet Cove</h2>
    <p class="subtitle">Waves hush against the hull. Choose one: recover, sharpen, or let a bad chart go.</p>
    <div class="choice-row">
      <div class="option-card" data-action="rest:heal"><div class="opt-icon">🔥</div>
        <h3>Rest by the Fire</h3><p>Heal <b>${heal} HP</b> (30% of max).<br>Currently ${state.run.hp} / ${state.run.maxHp} HP.</p></div>
      <div class="option-card" data-action="rest:upgrade"><div class="opt-icon">🛠</div>
        <h3>Sharpen a Chart</h3><p>Upgrade a card in your deck — bigger numbers, same cost.</p></div>
      <div class="option-card" data-action="rest:remove"><div class="opt-icon">✂️</div>
        <h3>Burn a Bad Chart</h3><p>Remove a card from your deck. Lean decks draw their best cards.</p></div>
    </div></div>`;
}

export function renderPickCard(state) {
  const cards = state.run.deck.map((c, i) =>
    cardHtml(c, { action: `pick-card:${i}` })).join('');
  return `${seaBgPlain}<div class="panel-screen" style="justify-content:flex-start;overflow:auto">
    <h2>${state.pickMode === 'upgrade' ? '🛠 Choose a card to upgrade' : '✂ Choose a card to remove'}</h2>
    <div class="deck-grid" style="justify-content:center;max-width:1160px">${cards}</div>
    <button class="big-btn coral" data-action="pick-cancel">Cancel</button></div>`;
}

export function renderEvent(state) {
  const ev = state.event;
  const choices = ev.choices.map((c, i) => `<div class="option-card" data-action="event:${i}">
    <h3>${esc(c.label)}</h3><p>${esc(c.detail)}</p></div>`).join('');
  return `${seaBgPlain}<div class="panel-screen">
    <div style="font-size:76px">${ev.icon}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="subtitle">${esc(ev.text)}</p>
    <div class="choice-row">${choices}</div></div>`;
}

export function renderTreasure(state) {
  const relic = state.treasureRelic;
  return `${seaBgPlain}<div class="panel-screen">
    <div style="font-size:84px">💎</div>
    <h2>A Sunken Treasure!</h2>
    ${relic ? `<div class="option-card" style="cursor:default"><div class="opt-icon">${relic.icon}</div>
      <h3>${esc(relic.name)}</h3><p>${esc(relic.text)}</p></div>`
      : '<p class="subtitle">The chest holds 60 gold and a very smug crab.</p>'}
    <button class="big-btn gold" data-action="treasure-take">${relic ? 'Take the relic' : 'Take the gold'} ⛵</button>
  </div>`;
}

export function renderSummary(state) {
  const s = state.summary;
  const run = state.run;
  return `${seaBgPlain}<div class="panel-screen">
    <div style="font-size:84px">${s.won ? '👑' : '💀'}</div>
    <h2>${s.won ? 'The Meridian Is Yours!' : 'The Sea Keeps Your Charts'}</h2>
    <p class="subtitle">${s.won
      ? 'The Admiral sinks with his drowned empire. Your chart of the archipelago is complete — the first true map in a hundred years.'
      : `Your voyage ends on floor ${run.floor}. The tide takes the deck, but the next cartographer sails with your notes.`}</p>
    <div class="summary-stats">
      <div class="summary-stat"><div class="num">${run.floor}/14</div><div class="lbl">FLOOR REACHED</div></div>
      <div class="summary-stat"><div class="num">${s.kills}</div><div class="lbl">ENEMIES SUNK</div></div>
      <div class="summary-stat"><div class="num">${run.deck.length}</div><div class="lbl">CARDS IN DECK</div></div>
      <div class="summary-stat"><div class="num">${run.relics.length}</div><div class="lbl">RELICS</div></div>
      <div class="summary-stat"><div class="num">🪙 ${run.gold}</div><div class="lbl">GOLD</div></div>
      <div class="summary-stat"><div class="num">${s.minutes}m</div><div class="lbl">VOYAGE TIME</div></div>
    </div>
    <div style="display:flex;gap:16px">
      <button class="big-btn gold" data-action="new-run">⛵ New Run</button>
      <button class="big-btn" data-action="title">🗺 Title</button>
    </div></div>`;
}

export function renderHelp() {
  return `<div class="overlay"><div class="overlay-box">
    <h2>🧭 How to Play — Tideglass Cartographer</h2>
    <p><b>Goal:</b> sail a branching chart of 14 rooms and defeat the Admiral of the Sunken Meridian.
    Death ends the run; the deck you build along the way is your only weapon.</p>
    <ul>
      <li><b>Combat:</b> each turn you gain <b>3 ⚡ Energy</b> and draw 5 cards. Click a card (or press
        <b>1–9</b>), then click a target enemy if it needs one. <b>E / Space</b> ends your turn.</li>
      <li><b>Intents:</b> the banner above each enemy shows exactly what it will do next —
        ⚔ attack, 🛡 defend, ⬆ buff, ⬇ weaken, ☠ poison. Plan your Block around it.</li>
      <li><b>Block</b> absorbs damage and resets each turn. <b>Vulnerable</b> = +50% damage taken.
        <b>Weak</b> = −25% damage dealt. <b>Poison</b> ticks every turn. <b>Strength</b> adds to every hit.
        <b>Thorns</b> punish attackers. <b>Powers</b> last the whole combat.</li>
      <li><b>Deckbuilding:</b> after each fight, take 1 of 3 cards (or skip). Elites and treasure
        grant <b>relics</b> with permanent effects. Shops sell cards/relics/potions and card removal.
        Rests heal, upgrade or remove. Events are gambles.</li>
      <li><b>Potions</b> (bottom-left) are one-use and free to play. <b>D</b> views your deck,
        <b>H</b> this help, <b>Esc</b> cancels targeting. 🎵 music, 🔊 sound.</li>
      <li>Your run auto-saves; the seed on the title screen reproduces a voyage.</li>
    </ul>
    <p style="margin-top:16px"><button class="big-btn gold" data-action="close-overlay">Back to the Sea ⛵</button></p>
  </div></div>`;
}

export function renderDeckView(state) {
  const cards = state.run.deck.map((c) => cardHtml(c)).join('');
  return `<div class="overlay"><div class="overlay-box">
    <h2>🃏 Your Deck (${state.run.deck.length} cards)</h2>
    <div class="deck-grid">${cards}</div>
    <p style="margin-top:16px"><button class="big-btn gold" data-action="close-overlay">Close (Esc)</button></p>
  </div></div>`;
}
