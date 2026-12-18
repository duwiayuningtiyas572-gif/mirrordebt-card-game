// The 144-card catalogue: 8 suits x 18 ranks, every card named, priced and
// armed. Rank drives both numbers a player reads at a glance: cost is the
// energy to borrow the card (and to bind it), attack is what it deals when it
// lands — and what it will deal to YOU when the debt flips, unbound.

import { SUITS } from './data-suits.js';

export const RANK_TITLES = [
  'Spark', 'Whisper', 'Coin', 'Knave', 'Squire', 'Herald',
  'Lancer', 'Warden', 'Reaver', 'Oracle', 'Captain', 'Marshal',
  'Champion', 'Warlord', 'Archon', 'Sovereign', 'Colossus', 'World-Debt',
];

export const RANKS_PER_SUIT = RANK_TITLES.length; // 18

export function costForRank(rank) {
  return Math.ceil(rank / 3); // ranks 1-3 cost 1 ... ranks 16-18 cost 6
}

export function attackForRank(rank) {
  return Math.ceil(rank / 2); // ranks 1-2 hit 1 ... ranks 17-18 hit 9
}

export function buildCardCatalogue() {
  const cards = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= RANKS_PER_SUIT; rank++) {
      cards.push({
        id: `${suit.id}-${rank}`,
        suit: suit.id,
        rank,
        title: RANK_TITLES[rank - 1],
        name: `${suit.name} ${RANK_TITLES[rank - 1]}`,
        cost: costForRank(rank),
        atk: attackForRank(rank),
      });
    }
  }
  return cards; // 8 x 18 = 144 unique cards
}

export const CARD_CATALOGUE = buildCardCatalogue();

export function cardById(id) {
  return CARD_CATALOGUE.find((c) => c.id === id) || CARD_CATALOGUE[0];
}

// A fresh instance for a duel: catalogue data plus a unique seat in this game.
let instanceCounter = 0;
export function instantiateCard(card) {
  instanceCounter += 1;
  return { ...card, uid: `${card.id}#${instanceCounter}` };
}

export function catalogueCounts() {
  return {
    cards: CARD_CATALOGUE.length,
    suits: SUITS.length,
    ranks: RANKS_PER_SUIT,
    uniqueNames: new Set(CARD_CATALOGUE.map((c) => c.name)).size,
  };
}
