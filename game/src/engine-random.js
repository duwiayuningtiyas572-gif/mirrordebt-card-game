// Seeded randomness: the same seed deals the same duel, so a screenshot, a
// cold-play test and a player's rematch can all be reproduced exactly.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffleWithRng(items, rng) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function pickWithRng(items, rng) {
  return items[Math.floor(rng() * items.length)];
}
