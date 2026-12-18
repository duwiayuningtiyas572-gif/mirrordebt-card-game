// Screenshot staging: real duel states, dealt from the real catalogue, frozen
// at the most readable instant — a loan mid-flip on the cover, because that
// flip IS the game. Nothing here is drawn that the game itself cannot reach.

import { cardById, instantiateCard } from './data-cards.js';
import { createDuel } from './engine-state.js';
import { computeLordIntent } from './engine-ai.js';

function stagedCard(id) {
  return instantiateCard(cardById(id));
}

export function stageCoverDuel() {
  const state = createDuel(8, 20261218);
  state.round = 6;
  state.player.life = 27;
  state.player.shield = 4;
  state.player.energy = 6;
  state.player.score = 31;
  state.foe.life = 19;
  state.foe.shield = 2;
  state.foe.energy = 6;
  state.foe.score = 26;
  state.player.hand = ['ember-14', 'tide-9', 'mirror-16', 'thorn-6', 'bloom-11'].map(stagedCard);
  state.foe.hand = ['void-15', 'gale-8', 'stone-12', 'ember-5', 'mirror-10'].map(stagedCard);
  state.lanes = [
    { card: stagedCard('ember-13'), owner: 'player', bound: true, atkBonus: 1, bondName: 'Ember–Bloom Pact', bornRound: 4 },
    { card: stagedCard('mirror-16'), owner: 'player', bound: false, atkBonus: 0, bondName: null, bornRound: 6 },
    { card: stagedCard('void-12'), owner: 'foe', bound: false, atkBonus: 0, bondName: null, bornRound: 6 },
  ];
  state.selected = 2;
  state.message = 'Mirror Sovereign hits for 8 — bind it for 3◆ or it flips on YOU!';
  state.intent = computeLordIntent(state);
  state.stats = { dealt: 21, taken: 13, flips: 2, binds: 2, bonds: 3, challenges: 2, shattered: 4 };
  state.log = ['Ember–Bloom Pact! The bond binds the loan.', 'DEBT DUE: Void Marshal flips for 6!'];
  return state;
}

export function stageWinDuel() {
  const state = stageCoverDuel();
  state.foe.life = 0;
  state.player.life = 14;
  state.winner = 'player';
  state.screen = 'win';
  state.endReason = 'Madame Mirrordeep cannot pay. The mirror is yours.';
  state.stats = { dealt: 40, taken: 26, flips: 3, binds: 3, bonds: 4, challenges: 3, shattered: 7 };
  return state;
}

export function stageLossDuel() {
  const state = stageCoverDuel();
  state.player.life = 0;
  state.foe.life = 11;
  state.winner = 'foe';
  state.screen = 'loss';
  state.endReason = 'Your own borrowed cards collected. The ledger always balances.';
  state.stats = { dealt: 29, taken: 40, flips: 5, binds: 1, bonds: 2, challenges: 2, shattered: 6 };
  return state;
}
