// The eight suits of MIRRORDEBT. Every suit is told apart by colour AND shape,
// never by text alone: a red triangle is Ember even at thumbnail size. Each suit
// also carries one on-play gift, so the suit you borrow matters as much as the
// size of the loan. Suits sit on a wheel: each one counters the next two, which
// is what makes a challenge readable before you commit to it.

export const SUITS = [
  { id: 'ember', name: 'Ember', glyph: '▲', color: '#ff5a3c', deep: '#7a1d0e', glow: '#ffb03a',
    gift: 'Burn', giftText: '+2 damage as it lands' },
  { id: 'tide', name: 'Tide', glyph: '●', color: '#2fb7ff', deep: '#0b3d66', glow: '#9be7ff',
    gift: 'Mend', giftText: 'heal 3 life' },
  { id: 'thorn', name: 'Thorn', glyph: '◆', color: '#53d769', deep: '#14532d', glow: '#b6ff9e',
    gift: 'Snare', giftText: 'foe loses 2 energy next turn' },
  { id: 'gale', name: 'Gale', glyph: '≋', color: '#ffd23c', deep: '#6b4e00', glow: '#fff3a6',
    gift: 'Gust', giftText: 'draw a card' },
  { id: 'stone', name: 'Stone', glyph: '■', color: '#c9a86a', deep: '#4a3820', glow: '#ffe1a8',
    gift: 'Bulwark', giftText: 'gain 4 shield' },
  { id: 'bloom', name: 'Bloom', glyph: '✿', color: '#ff6fb5', deep: '#66123c', glow: '#ffc2dd',
    gift: 'Surge', giftText: 'gain 2 energy now' },
  { id: 'void', name: 'Void', glyph: '☾', color: '#a06bff', deep: '#2c145e', glow: '#d3b8ff',
    gift: 'Erase', giftText: 'foe discards a card' },
  { id: 'mirror', name: 'Mirror', glyph: '✦', color: '#4ff2e0', deep: '#0a4a44', glow: '#c8fff6',
    gift: 'Reflect', giftText: 'heal 2 and gain 2 shield' },
];

export function suitById(id) {
  return SUITS.find((s) => s.id === id) || SUITS[0];
}

export function suitIndex(id) {
  return SUITS.findIndex((s) => s.id === id);
}

// Wheel distance from attacker suit to defender suit, 0..7 around the wheel.
export function wheelDistance(attackerId, defenderId) {
  return (suitIndex(defenderId) - suitIndex(attackerId) + SUITS.length) % SUITS.length;
}

// A suit counters the next two suits on the wheel: +3 strength in a challenge.
export function suitCounters(attackerId, defenderId) {
  const d = wheelDistance(attackerId, defenderId);
  return d === 1 || d === 2;
}

export function counterBonus(attackerId, defenderId) {
  return suitCounters(attackerId, defenderId) ? 3 : 0;
}

// Opposite suits (distance 4) clash hardest when bonded; neighbours harmonise.
export function suitRelation(aId, bId) {
  if (aId === bId) return 'pure';
  const d = Math.min(wheelDistance(aId, bId), wheelDistance(bId, aId));
  if (d === 4) return 'clash';
  if (d === 1) return 'harmony';
  return 'pact';
}
