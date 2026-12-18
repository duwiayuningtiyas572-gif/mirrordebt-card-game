// The mirror rules, the whole game in one file:
//  * Play a card to an empty lane: it strikes the foe now, as a LOAN.
//  * At the start of your next turn an unbound loan FLIPS to the foe, strikes
//    YOU for the same attack, then shatters. Borrowed power always returns.
//  * Escape the flip two ways, this turn only: BIND it by paying half its
//    cost again (it stays yours and strikes every turn for half), or BOND a second
//    card onto it (one of 36 suit bonds binds it free, with a bonus).
//  * Challenge a foe lane card with a stronger (or countering) card to shatter
//    it and take the lane; lose the challenge and the defender binds for free.
// Every rule returns events so the table can animate exactly what happened.

import { suitById, counterBonus } from './data-suits.js';
import { bondForSuits } from './data-bonds.js';
import {
  sideOf, otherSide, drawCards, pushLog, laneCardAtk, energyForRound, MAX_ROUNDS,
} from './engine-state.js';

export function dealDamage(state, targetWho, amount, events, laneIndex, label) {
  const side = sideOf(state, targetWho);
  const blocked = Math.min(side.shield, amount);
  side.shield -= blocked;
  const through = amount - blocked;
  side.life -= through;
  if (targetWho === 'foe') state.stats.dealt += through;
  else state.stats.taken += through;
  events.push({ type: 'damage', who: targetWho, amount: through, blocked, lane: laneIndex, label });
  checkDuelEnd(state, events);
  return through;
}

export function healSide(state, who, amount, events) {
  const side = sideOf(state, who);
  const healed = Math.min(40 - side.life, amount);
  side.life += healed;
  if (healed > 0) events.push({ type: 'heal', who, amount: healed });
  return healed;
}

export function applySuitGift(state, who, card, events, laneIndex) {
  const me = sideOf(state, who);
  const foe = sideOf(state, otherSide(who));
  const suit = suitById(card.suit);
  events.push({ type: 'gift', who, suit: card.suit, label: `${suit.gift}: ${suit.giftText}`, lane: laneIndex });
  if (card.suit === 'ember') dealDamage(state, otherSide(who), 2, events, laneIndex, 'Burn');
  else if (card.suit === 'tide') healSide(state, who, 3, events);
  else if (card.suit === 'thorn') foe.energyPenalty += 2;
  else if (card.suit === 'gale') drawCards(state, who, 1);
  else if (card.suit === 'stone') me.shield += 4;
  else if (card.suit === 'bloom') me.energy += 2;
  else if (card.suit === 'void' && foe.hand.length > 0) {
    const lost = foe.hand.splice(Math.floor(state.rng() * foe.hand.length), 1)[0];
    state.discard.push(lost);
    events.push({ type: 'discard', who: otherSide(who), label: `${lost.name} erased` });
  } else if (card.suit === 'mirror') { healSide(state, who, 2, events); me.shield += 2; }
}

function takeFromHand(state, who, handIndex) {
  return sideOf(state, who).hand.splice(handIndex, 1)[0];
}

export function canAfford(state, who, cost) {
  return sideOf(state, who).energy >= cost;
}

// Play to an empty lane: strike now, owe the flip next turn.
export function playCardToLane(state, who, handIndex, laneIndex) {
  const events = [];
  const me = sideOf(state, who);
  const card = me.hand[handIndex];
  if (!card || state.lanes[laneIndex] || !canAfford(state, who, card.cost) || state.winner) return events;
  me.energy -= card.cost;
  takeFromHand(state, who, handIndex);
  state.lanes[laneIndex] = { card, owner: who, bound: false, atkBonus: 0, bondName: null, bornRound: state.round };
  events.push({ type: 'play', who, lane: laneIndex, card });
  pushLog(state, `${me.name} borrows ${card.name} (ATK ${card.atk}) in lane ${laneIndex + 1}.`);
  dealDamage(state, otherSide(who), card.atk, events, laneIndex, card.name);
  if (!state.winner) applySuitGift(state, who, card, events, laneIndex);
  me.score += card.atk;
  return events;
}

// Pay the cost again: the loan is yours for good.
export function bindLoanCard(state, who, laneIndex) {
  const events = [];
  const lane = state.lanes[laneIndex];
  const me = sideOf(state, who);
  const bindCost = Math.ceil(lane.card.cost / 2);
  if (!lane || lane.owner !== who || lane.bound || !canAfford(state, who, bindCost)) return events;
  me.energy -= bindCost;
  lane.bound = true;
  if (who === 'player') state.stats.binds += 1;
  events.push({ type: 'bind', who, lane: laneIndex, card: lane.card });
  pushLog(state, `${me.name} binds ${lane.card.name}. It will never flip.`);
  return events;
}

// Second card onto your own lane: one of the 36 bonds, binds free + bonus.
export function bondOntoLane(state, who, handIndex, laneIndex) {
  const events = [];
  const lane = state.lanes[laneIndex];
  const me = sideOf(state, who);
  const card = me.hand[handIndex];
  if (!lane || lane.owner !== who || !card || !canAfford(state, who, card.cost) || state.winner) return events;
  me.energy -= card.cost;
  takeFromHand(state, who, handIndex);
  const bond = bondForSuits(lane.card.suit, card.suit);
  const wasBound = lane.bound;
  lane.bound = true;
  lane.bondName = bond.name;
  lane.atkBonus += 1;
  state.discard.push(card);
  if (who === 'player') state.stats.bonds += 1;
  events.push({ type: 'bond', who, lane: laneIndex, card, bond });
  pushLog(state, `${bond.name}! ${card.name} seals ${lane.card.name} (now ATK ${laneCardAtk(lane)}).`);
  const bonus = bond.bonusDamage === 'full' ? Math.ceil(laneCardAtk(lane) / 2) : bond.bonusDamage;
  dealDamage(state, otherSide(who), bonus, events, laneIndex, bond.name);
  if (!state.winner && bond.relation === 'harmony') { healSide(state, who, 3, events); drawCards(state, who, 1); }
  if (!state.winner && bond.relation === 'pact') { me.energy += 2; me.shield += 3; }
  if (!wasBound) pushLog(state, 'The bond binds the loan — no flip is coming.');
  return events;
}

// Attack a foe lane card. Countering suits fight at +3.
export function challengeLane(state, who, handIndex, laneIndex) {
  const events = [];
  const lane = state.lanes[laneIndex];
  const me = sideOf(state, who);
  const card = me.hand[handIndex];
  if (!lane || lane.owner === who || !card || !canAfford(state, who, card.cost) || state.winner) return events;
  me.energy -= card.cost;
  takeFromHand(state, who, handIndex);
  if (who === 'player') state.stats.challenges += 1;
  const strength = card.atk + counterBonus(card.suit, lane.card.suit);
  const defence = laneCardAtk(lane);
  events.push({ type: 'challenge', who, lane: laneIndex, card, strength, defence });
  if (strength > defence) {
    pushLog(state, `${card.name} (${strength}) shatters ${lane.card.name} (${defence}) and takes lane ${laneIndex + 1} — as a fresh loan.`);
    state.discard.push(lane.card);
    state.stats.shattered += 1;
    state.lanes[laneIndex] = { card, owner: who, bound: false, atkBonus: 0, bondName: null, bornRound: state.round };
    dealDamage(state, otherSide(who), strength - defence, events, laneIndex, 'Breakthrough');
    if (!state.winner) applySuitGift(state, who, card, events, laneIndex);
  } else {
    pushLog(state, `${card.name} (${strength}) breaks on ${lane.card.name} (${defence}). The defender binds for free!`);
    state.discard.push(card);
    lane.bound = true;
    events.push({ type: 'bind', who: lane.owner, lane: laneIndex, card: lane.card, free: true });
  }
  return events;
}

// Start of a side's turn: bound cards strike for half, then unbound loans
// flip to the foe, strike their borrower, and shatter. Order is the lesson:
// what you bound works for you; what you borrowed works on you.
export function beginTurn(state, who) {
  const events = [];
  for (let i = 0; i < state.lanes.length; i++) {
    const lane = state.lanes[i];
    if (lane && lane.owner === who && lane.bound && !state.winner) {
      const hit = Math.ceil(laneCardAtk(lane) / 2);
      events.push({ type: 'boundStrike', who, lane: i, card: lane.card });
      dealDamage(state, otherSide(who), hit, events, i, `${lane.card.name} (bound)`);
    }
  }
  for (let i = 0; i < state.lanes.length; i++) {
    const lane = state.lanes[i];
    if (lane && lane.owner === who && !lane.bound && !state.winner) {
      const card = lane.card;
      state.lanes[i] = null;
      state.discard.push(card);
      state.stats.flips += 1;
      state.stats.shattered += 1;
      events.push({ type: 'flip', who, lane: i, card });
      pushLog(state, `DEBT DUE: ${card.name} flips and strikes ${sideOf(state, who).name} for ${card.atk}!`);
      dealDamage(state, who, card.atk, events, i, `${card.name} flips`);
    }
  }
  const me = sideOf(state, who);
  me.energy = Math.max(0, energyForRound(state.round) - me.energyPenalty);
  me.energyPenalty = 0;
  drawCards(state, who, 1);
  return events;
}

export function checkDuelEnd(state, events) {
  if (state.winner) return;
  if (state.foe.life <= 0 && state.player.life <= 0) finishDuel(state, state.player.life >= state.foe.life ? 'player' : 'foe', 'Both ledgers closed at once; the higher life keeps the table.', events);
  else if (state.foe.life <= 0) finishDuel(state, 'player', `${state.lord.name} cannot pay. The mirror is yours.`, events);
  else if (state.player.life <= 0) finishDuel(state, 'foe', 'Your own borrowed cards collected. The ledger always balances.', events);
  else if (state.round > MAX_ROUNDS || (state.deck.length === 0 && state.player.hand.length === 0 && state.foe.hand.length === 0)) {
    const winner = state.player.life === state.foe.life
      ? (state.player.score >= state.foe.score ? 'player' : 'foe')
      : (state.player.life > state.foe.life ? 'player' : 'foe');
    finishDuel(state, winner, 'The deck is spent. Life, then score, settles the account.', events);
  }
}

function finishDuel(state, winner, reason, events) {
  state.winner = winner;
  state.endReason = reason;
  state.screen = winner === 'player' ? 'win' : 'loss';
  events.push({ type: 'end', who: winner });
  pushLog(state, reason);
}

export function legalPlays(state, who) {
  const me = sideOf(state, who);
  const plays = [];
  me.hand.forEach((card, handIndex) => {
    if (card.cost > me.energy) return;
    state.lanes.forEach((lane, laneIndex) => {
      if (!lane) plays.push({ kind: 'play', handIndex, laneIndex, card });
      else if (lane.owner === who) plays.push({ kind: 'bond', handIndex, laneIndex, card });
      else plays.push({ kind: 'challenge', handIndex, laneIndex, card });
    });
  });
  state.lanes.forEach((lane, laneIndex) => {
    if (lane && lane.owner === who && !lane.bound && Math.ceil(lane.card.cost / 2) <= me.energy) {
      plays.push({ kind: 'bind', laneIndex, card: lane.card });
    }
  });
  return plays;
}

export function applyPlay(state, who, play) {
  if (play.kind === 'play') return playCardToLane(state, who, play.handIndex, play.laneIndex);
  if (play.kind === 'bond') return bondOntoLane(state, who, play.handIndex, play.laneIndex);
  if (play.kind === 'challenge') return challengeLane(state, who, play.handIndex, play.laneIndex);
  if (play.kind === 'bind') return bindLoanCard(state, who, play.laneIndex);
  return [];
}
