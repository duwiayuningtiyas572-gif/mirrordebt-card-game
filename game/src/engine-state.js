// Duel state: one shared 144-card deck, two face-up hands, three lanes and
// 40 life apiece. The state is plain data; rules mutate it and return events,
// rendering only reads it, so the whole duel can be cold-played headlessly.

import { CARD_CATALOGUE, instantiateCard } from './data-cards.js';
import { lordByIndex } from './data-lords.js';
import { makeRng, shuffleWithRng } from './engine-random.js';

export const LANE_COUNT = 3;
export const STARTING_LIFE = 40;
export const STARTING_HAND = 5;
export const MAX_HAND = 7;
export const MAX_ROUNDS = 24;

export function energyForRound(round) {
  return Math.min(8, 3 + round); // round 1: 4 energy, growing to 8
}

function makeSide(name) {
  return {
    name, life: STARTING_LIFE, shield: 0, energy: 0, energyPenalty: 0,
    hand: [], score: 0,
  };
}

export function createDuel(lordIndex, seed) {
  const rng = makeRng(seed);
  const lord = lordByIndex(lordIndex);
  const deck = shuffleWithRng(CARD_CATALOGUE.map(instantiateCard), rng);
  const state = {
    screen: 'table',
    lordIndex,
    lord,
    seed,
    rng,
    round: 1,
    turn: 'player',
    deck,
    discard: [],
    player: makeSide('You'),
    foe: makeSide(lord.name),
    lanes: [null, null, null],
    selected: -1,
    selectedLane: -1,
    message: 'Your move: play a card, then bind it — or it flips on you.',
    intent: null,
    log: [`${lord.name} opens the ledger. “${lord.quote}”`],
    stats: { dealt: 0, taken: 0, flips: 0, binds: 0, bonds: 0, challenges: 0, shattered: 0 },
    winner: null,
    endReason: '',
  };
  drawCards(state, 'player', STARTING_HAND);
  drawCards(state, 'foe', STARTING_HAND);
  // Later lords open behind a thicker ledger-shield; you always strike first.
  state.foe.shield = Math.floor(lordIndex / 2);
  state.player.energy = energyForRound(1);
  state.foe.energy = energyForRound(1);
  return state;
}

export function sideOf(state, who) {
  return who === 'player' ? state.player : state.foe;
}

export function otherSide(who) {
  return who === 'player' ? 'foe' : 'player';
}

export function drawCards(state, who, count) {
  const side = sideOf(state, who);
  let drawn = 0;
  for (let i = 0; i < count && state.deck.length > 0 && side.hand.length < MAX_HAND; i++) {
    side.hand.push(state.deck.pop());
    drawn += 1;
  }
  return drawn;
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.shift();
}

export function laneCardAtk(lane) {
  return lane ? lane.card.atk + (lane.atkBonus || 0) : 0;
}
