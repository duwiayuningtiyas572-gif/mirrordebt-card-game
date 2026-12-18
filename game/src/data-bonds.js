// The 36 bonds: every way two suits can be tied together on one lane.
// 8 pure bonds (same suit on same suit) + 28 cross-suit pairs = 36 recipes.
// Playing a second card onto your own loan card bonds the pair and binds the
// loan for free — the bond is the second way out of a debt, beside paying
// the bind cost, and each relation pays a different bonus.

import { SUITS, suitRelation } from './data-suits.js';

const BOND_FLAVOUR = {
  pure: { verb: 'Seal', bonusText: 'strike again for half ATK', bonusDamage: 'full' },
  clash: { verb: 'Clash', bonusText: '+4 damage, the opposites explode', bonusDamage: 4 },
  harmony: { verb: 'Harmony', bonusText: '+2 damage, heal 3, draw 1', bonusDamage: 2 },
  pact: { verb: 'Pact', bonusText: '+2 damage, gain 2 energy, 3 shield', bonusDamage: 2 },
};

export function buildBondCatalogue() {
  const bonds = [];
  for (let i = 0; i < SUITS.length; i++) {
    for (let j = i; j < SUITS.length; j++) {
      const a = SUITS[i];
      const b = SUITS[j];
      const relation = suitRelation(a.id, b.id);
      const flavour = BOND_FLAVOUR[relation];
      bonds.push({
        id: `${a.id}+${b.id}`,
        suits: [a.id, b.id],
        relation,
        name: a.id === b.id ? `${a.name} ${flavour.verb}` : `${a.name}–${b.name} ${flavour.verb}`,
        bonusText: flavour.bonusText,
        bonusDamage: flavour.bonusDamage,
      });
    }
  }
  return bonds; // 8 pure + 28 pairs = 36 bonds
}

export const BOND_CATALOGUE = buildBondCatalogue();

export function bondForSuits(aId, bId) {
  return BOND_CATALOGUE.find(
    (bond) => (bond.suits[0] === aId && bond.suits[1] === bId)
      || (bond.suits[0] === bId && bond.suits[1] === aId),
  ) || BOND_CATALOGUE[0];
}

export function bondCounts() {
  const byRelation = {};
  for (const bond of BOND_CATALOGUE) byRelation[bond.relation] = (byRelation[bond.relation] || 0) + 1;
  return { bonds: BOND_CATALOGUE.length, byRelation };
}
