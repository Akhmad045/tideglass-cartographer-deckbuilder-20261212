// deck-piles-draw-discard-exhaust.js — the four piles of a combat:
// draw pile, hand, discard pile and exhaust pile, with reshuffle rules.

export function newPiles(deckInstances, rng) {
  return {
    draw: rng.shuffle(deckInstances.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhaust: [],
  };
}

export function drawCards(piles, count, rng) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (piles.hand.length >= 10) break; // hand limit
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) break;
      piles.draw = rng.shuffle(piles.discard);
      piles.discard = [];
    }
    const card = piles.draw.pop();
    piles.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function discardHand(piles) {
  piles.discard.push(...piles.hand);
  piles.hand = [];
}

export function playFromHand(piles, handIndex, exhausts) {
  const [card] = piles.hand.splice(handIndex, 1);
  if (card) (exhausts ? piles.exhaust : piles.discard).push(card);
  return card;
}

export function pileCounts(piles) {
  return {
    draw: piles.draw.length, hand: piles.hand.length,
    discard: piles.discard.length, exhaust: piles.exhaust.length,
  };
}
