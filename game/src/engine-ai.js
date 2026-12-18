// The Debt Lord brain: a readable heuristic, not a black box. It scores every
// legal play the way its temperament says — swing size, flip risk, bond love,
// challenge appetite — and its best first move is announced as INTENT before
// your turn, so you can bind, block or bait against a plan you can see.

import { counterBonus } from './data-suits.js';
import { bondForSuits } from './data-bonds.js';
import { sideOf, otherSide, laneCardAtk } from './engine-state.js';
import { legalPlays, applyPlay, beginTurn, checkDuelEnd } from './engine-rules.js';

export function scorePlayForTemperament(state, who, play, temperament) {
  const me = sideOf(state, who);
  const foe = sideOf(state, otherSide(who));
  const lane = state.lanes[play.laneIndex];
  let score = state.rng() * 0.6;
  if (temperament.favoured.includes(play.card.suit)) score += 1.2;
  if (play.kind === 'play') {
    score += play.card.atk * (0.7 + temperament.aggression);
    // An unbound loan is a promise to take the same hit: prudent lords price it in.
    const canBindAfter = me.energy - play.card.cost >= Math.ceil(play.card.cost / 2);
    if (!canBindAfter) score -= play.card.atk * temperament.prudence * 0.85;
    if (play.card.atk >= foe.life) score += 100; // lethal now beats debt later
    if (play.card.suit === 'ember') score += 1.5;
    if (play.card.suit === 'tide' && me.life < 18) score += 2.5;
    if (play.card.suit === 'stone' && me.shield === 0) score += 1.4;
  } else if (play.kind === 'bind') {
    score += laneCardAtk(lane) * (0.5 + temperament.prudence) + 2;
  } else if (play.kind === 'bond') {
    const bond = bondForSuits(lane.card.suit, play.card.suit);
    score += (1 + temperament.bondLove * 3.5) + (bond.relation === 'pure' ? laneCardAtk(lane) : 2);
    if (!lane.bound) score += lane.card.atk * temperament.prudence; // saves the flip
  } else if (play.kind === 'challenge') {
    const strength = play.card.atk + counterBonus(play.card.suit, lane.card.suit);
    const defence = laneCardAtk(lane);
    if (strength > defence) score += (defence + 3) * temperament.challenge + (lane.bound ? 3 : 0);
    else score -= 6; // a failed challenge binds the defender for free: never gift it
  }
  score -= play.card.cost * 0.35;
  return score;
}

export function chooseBestPlay(state, who, temperament) {
  const plays = legalPlays(state, who);
  let best = null;
  let bestScore = 1.2; // below this, holding energy is better than borrowing badly
  for (const play of plays) {
    const score = scorePlayForTemperament(state, who, play, temperament);
    if (score > bestScore) { bestScore = score; best = play; }
  }
  return best;
}

// The announced plan: computed from the face-up hand, shown during your turn.
export function computeLordIntent(state) {
  if (state.winner) return null;
  const temperament = state.lord;
  const plays = legalPlays(state, 'foe');
  let best = null;
  let bestScore = -Infinity;
  for (const play of plays) {
    const score = scorePlayForTemperament(state, 'foe', play, temperament);
    if (score > bestScore) { bestScore = score; best = play; }
  }
  if (!best) return { text: `${state.lord.name} intends to hold and let debts fall due.`, kind: 'hold' };
  const laneName = ['I', 'II', 'III'][best.laneIndex];
  const verbs = {
    play: `borrow ${best.card.name} (ATK ${best.card.atk}) into lane ${laneName}`,
    bind: `bind ${best.card.name} in lane ${laneName} so it never flips`,
    bond: `bond ${best.card.name} onto lane ${laneName}`,
    challenge: `challenge lane ${laneName} with ${best.card.name}`,
  };
  return { text: `INTENT: ${state.lord.name} will ${verbs[best.kind]}.`, kind: best.kind, laneIndex: best.laneIndex, cardName: best.card.name };
}

// One full lord turn as a list of event batches, so the table can animate
// each step with a beat between them instead of teleporting the result.
export function planLordTurn(state) {
  const batches = [];
  batches.push(beginTurn(state, 'foe'));
  let guard = 0;
  while (!state.winner && guard < 8) {
    guard += 1;
    const play = chooseBestPlay(state, 'foe', state.lord);
    if (!play) break;
    batches.push(applyPlay(state, 'foe', play));
  }
  return batches;
}

const AUTOPILOT_TEMPERAMENT = {
  aggression: 0.55, prudence: 0.7, bondLove: 0.6, challenge: 0.6, favoured: [],
};

// Cold-play driver: plays the human seat with the same heuristic family, so a
// headless duel proves the full loop (deal, borrow, flip, bind, bond, end).
export function autopilotPlayerTurn(state) {
  const batches = [];
  let guard = 0;
  while (!state.winner && guard < 8) {
    guard += 1;
    const play = chooseBestPlay(state, 'player', AUTOPILOT_TEMPERAMENT);
    if (!play) break;
    batches.push(applyPlay(state, 'player', play));
  }
  return batches;
}

export function coldPlayDuel(state, maxRounds) {
  let rounds = 0;
  while (!state.winner && rounds < (maxRounds || 40)) {
    rounds += 1;
    autopilotPlayerTurn(state);
    if (state.winner) break;
    planLordTurn(state);
    if (state.winner) break;
    state.round += 1;
    beginTurn(state, 'player');
    checkDuelEnd(state, []);
  }
  return { winner: state.winner, rounds: state.round, playerLife: state.player.life, foeLife: state.foe.life, stats: state.stats };
}
