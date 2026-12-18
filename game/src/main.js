// MIRRORDEBT boot and conductor: owns the screen, turns engine events into
// flips, sparks and tolls, sequences the Lord's turn with a beat per step,
// and exposes a cold-play hook so a headless browser can prove a full duel.

import { createDuel } from './engine-state.js';
import {
  playCardToLane, bondOntoLane, challengeLane, bindLoanCard, beginTurn,
} from './engine-rules.js';
import { computeLordIntent, planLordTurn, coldPlayDuel } from './engine-ai.js';
import { createFx, burstSparks, coinRain, floatingText, flashLane, shakeTable, updateFx, drawFx } from './fx-particles.js';
import {
  playCardSnap, playCoinChime, playBindSeal, playDebtToll, playShatter,
  playWinFlourish, playLossToll, toggleMute,
} from './audio-synth.js';
import { suitById } from './data-suits.js';
import { drawTable, LANE_CENTERS, LANE_Y, HAND_Y } from './render-table.js';
import {
  drawTitleScreen, drawWinScreen, drawLossScreen, drawCollectionScreen,
  drawBondsScreen, drawLordsScreen, drawHelpScreen,
} from './render-screens.js';
import { attachMouse, attachKeyboard } from './input-controls.js';
import { stageCoverDuel, stageWinDuel, stageLossDuel } from './shots-staging.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const app = {
  screen: 'title',
  lordIndex: 0,
  state: null,
  busy: false,
  seedBase: Math.floor(Math.random() * 1000000000),
};

const ui = {
  hits: [], hover: null, time: 0, fx: createFx(), flip: null, ghosts: [],
};

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function lanePoint(laneIndex) {
  return { x: LANE_CENTERS[laneIndex] ?? 640, y: LANE_Y + 130 };
}

function lifePoint(who) {
  return who === 'player' ? { x: 180, y: 600 } : { x: 180, y: 80 };
}

// Translate one engine event into table feel.
function presentEvent(event) {
  const at = event.lane !== undefined && event.lane !== null ? lanePoint(event.lane) : { x: 640, y: 360 };
  if (event.type === 'play') {
    playCardSnap();
    burstSparks(ui.fx, at.x, at.y, suitById(event.card.suit).glow, 26, 3.4);
    floatingText(ui.fx, at.x, at.y - 120, `${event.card.name} borrowed!`, '#ffd23c', 24);
  } else if (event.type === 'damage' && event.amount > 0) {
    const target = lifePoint(event.who);
    floatingText(ui.fx, target.x + 60, target.y, `-${event.amount}`, event.who === 'player' ? '#ff8fa0' : '#ffd23c', 40);
    burstSparks(ui.fx, target.x + 60, target.y - 10, '#ff5a3c', 18, 3);
    if (event.who === 'player') shakeTable(ui.fx, 7);
  } else if (event.type === 'flip') {
    playDebtToll();
    ui.flip = { lane: event.lane, t: 0 };
    flashLane(ui.fx, event.lane, '#e0344a');
    floatingText(ui.fx, at.x, at.y - 130, '⚠ DEBT FLIPS!', '#ff8fa0', 34);
    burstSparks(ui.fx, at.x, at.y, '#ff5a3c', 44, 4.4);
    shakeTable(ui.fx, 9);
  } else if (event.type === 'bind') {
    playBindSeal();
    flashLane(ui.fx, event.lane, '#2fae5f');
    floatingText(ui.fx, at.x, at.y - 120, '✓ BOUND', '#b6ff9e', 30);
    burstSparks(ui.fx, at.x, at.y, '#53d769', 30, 3);
  } else if (event.type === 'bond') {
    playCoinChime();
    flashLane(ui.fx, event.lane, '#ffd23c');
    floatingText(ui.fx, at.x, at.y - 130, event.bond.name, '#ffd23c', 27);
    burstSparks(ui.fx, at.x, at.y, suitById(event.card.suit).glow, 48, 4.2);
  } else if (event.type === 'challenge') {
    playShatter();
    floatingText(ui.fx, at.x, at.y - 130, `${event.strength} vs ${event.defence}`, '#ffffff', 28);
    burstSparks(ui.fx, at.x, at.y, '#ffffff', 40, 4.6);
    shakeTable(ui.fx, 6);
  } else if (event.type === 'gift') {
    floatingText(ui.fx, at.x, at.y + 128, event.label, suitById(event.suit).glow, 19);
  } else if (event.type === 'heal' && event.amount > 0) {
    const target = lifePoint(event.who);
    floatingText(ui.fx, target.x + 60, target.y - 34, `+${event.amount} ♥`, '#b6ff9e', 30);
  } else if (event.type === 'boundStrike') {
    floatingText(ui.fx, at.x, at.y - 120, 'bound strike', '#b6ff9e', 20);
  } else if (event.type === 'discard') {
    floatingText(ui.fx, 640, 200, event.label, '#d3b8ff', 20);
  }
}

function presentEvents(events) {
  for (const event of events) presentEvent(event);
}

function refreshIntent() {
  if (app.state && !app.state.winner) app.state.intent = computeLordIntent(app.state);
}

function checkScreenAfterAction() {
  const state = app.state;
  if (!state || !state.winner) return false;
  app.busy = true;
  setTimeout(() => {
    app.screen = state.winner === 'player' ? 'win' : 'loss';
    app.busy = false;
    if (state.winner === 'player') { coinRain(ui.fx, 1280); playWinFlourish(); }
    else playLossToll();
    announce(state.endReason);
  }, 1100);
  return true;
}

function startDuel(lordIndex, seed) {
  app.lordIndex = lordIndex;
  app.state = createDuel(lordIndex, seed ?? (app.seedBase + lordIndex * 7919 + Math.floor(Math.random() * 100000)));
  app.screen = 'table';
  app.busy = false;
  ui.flip = null;
  ui.ghosts = [];
  refreshIntent();
  announce(`Duel against ${app.state.lord.name}. ${app.state.message}`);
}

function playerPlayOnLane(laneIndex) {
  const state = app.state;
  if (!state || app.busy || state.turn !== 'player' || state.winner) return;
  const handIndex = state.selected;
  if (handIndex < 0) {
    const lane = state.lanes[laneIndex];
    if (lane && lane.owner === 'player' && !lane.bound) bindLane(laneIndex);
    else state.message = 'Pick a card from your hand first (click it, or press 1–7).';
    return;
  }
  const card = state.player.hand[handIndex];
  if (!card) return;
  if (card.cost > state.player.energy) {
    state.message = `${card.name} costs ${card.cost}◆ — you have ${state.player.energy}◆. Borrow smaller, or end the turn.`;
    return;
  }
  const lane = state.lanes[laneIndex];
  const handX = 640 - (state.player.hand.length * 118) / 2 + handIndex * 118;
  ui.ghosts.push({
    card, x0: handX, y0: HAND_Y - 26, x1: LANE_CENTERS[laneIndex] - 75, y1: LANE_Y + 30, t: 0,
  });
  let events = [];
  if (!lane) {
    events = playCardToLane(state, 'player', handIndex, laneIndex);
    state.message = `${card.name} strikes for ${card.atk}! Bind it for ${Math.ceil(card.cost / 2)}◆ or bond onto it — or it flips on you.`;
  } else if (lane.owner === 'player') {
    events = bondOntoLane(state, 'player', handIndex, laneIndex);
    state.message = 'Bond sealed: the loan is bound and will never flip.';
  } else {
    events = challengeLane(state, 'player', handIndex, laneIndex);
    state.message = state.lanes[laneIndex] && state.lanes[laneIndex].owner === 'player'
      ? 'Lane taken — but the challenger is a fresh loan. Bind or bond it!'
      : 'The challenge broke. The defender bound for free.';
  }
  state.selected = -1;
  presentEvents(events);
  refreshIntent();
  checkScreenAfterAction();
}

function bindLane(laneIndex) {
  const state = app.state;
  if (!state || app.busy || state.turn !== 'player' || state.winner) return;
  const lane = state.lanes[laneIndex];
  if (!lane || lane.owner !== 'player' || lane.bound) return;
  const cost = Math.ceil(lane.card.cost / 2);
  if (state.player.energy < cost) {
    state.message = `Binding ${lane.card.name} costs ${cost}◆ — you have ${state.player.energy}◆. It will flip…`;
    return;
  }
  presentEvents(bindLoanCard(state, 'player', laneIndex));
  state.message = `${lane.card.name} is bound. It strikes every turn and never flips.`;
  refreshIntent();
}

function endPlayerTurn() {
  const state = app.state;
  if (!state || app.busy || state.turn !== 'player' || state.winner || app.screen !== 'table') return;
  app.busy = true;
  state.selected = -1;
  state.turn = 'foe';
  state.message = `${state.lord.name} plays — watch the intent come true.`;
  const batches = planLordTurn(state);
  let delay = 650;
  for (const batch of batches) {
    setTimeout(() => presentEvents(batch), delay);
    delay += 850;
  }
  setTimeout(() => {
    if (checkScreenAfterAction()) return;
    state.round += 1;
    state.turn = 'player';
    const dueEvents = beginTurn(state, 'player');
    presentEvents(dueEvents);
    if (checkScreenAfterAction()) return;
    app.busy = false;
    refreshIntent();
    state.message = dueEvents.some((e) => e.type === 'flip')
      ? 'A debt flipped on you. Bind or bond the next loan — that is the whole game.'
      : 'Your move: borrow, bind, bond or challenge.';
    announce(state.message);
  }, delay + 500);
}

function onAction(action, data) {
  if (action === 'duel') { if (app.screen !== 'table') startDuel(app.lordIndex); return; }
  if (action === 'menu') { app.screen = 'title'; app.busy = false; return; }
  if (action === 'collection') { app.screen = 'collection'; return; }
  if (action === 'bonds') { app.screen = 'bonds'; return; }
  if (action === 'lords') { app.screen = 'lords'; return; }
  if (action === 'help') { app.screen = 'help'; return; }
  if (action === 'pickLord') { app.lordIndex = data; return; }
  if (action === 'mute') { announce(toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
  if (action === 'nextLord') { startDuel(Math.min(11, app.lordIndex + 1)); return; }
  if (action === 'rematch') { startDuel(app.lordIndex); return; }
  if (app.screen !== 'table' || !app.state) return;
  if (action === 'hand') {
    if (app.busy || app.state.turn !== 'player') return;
    app.state.selected = app.state.selected === data ? -1 : data;
    const card = app.state.player.hand[data];
    if (card) {
      app.state.message = `${card.name}: cost ${card.cost}◆, ATK ${card.atk}. Click a lane (Q/W/E) — empty to borrow, yours to bond, the Lord's to challenge.`;
    }
    playCardSnap();
  } else if (action === 'lane') playerPlayOnLane(data);
  else if (action === 'bind') bindLane(data);
  else if (action === 'bindKey') {
    const laneIndex = app.state.lanes.findIndex((lane) => lane && lane.owner === 'player' && !lane.bound);
    if (laneIndex >= 0) bindLane(laneIndex);
  } else if (action === 'endTurn') endPlayerTurn();
}

attachMouse(canvas, ui, onAction);
attachKeyboard(onAction);

function render(now) {
  ui.time = now;
  ui.hits = [];
  updateFx(ui.fx);
  if (ui.flip) {
    ui.flip.t += 0.022;
    if (ui.flip.t >= 1) ui.flip = null;
  }
  for (const ghost of ui.ghosts) ghost.t += 0.045;
  ui.ghosts = ui.ghosts.filter((ghost) => ghost.t < 1);
  ctx.save();
  if (ui.fx.shake > 0) {
    ctx.translate((Math.random() - 0.5) * ui.fx.shake, (Math.random() - 0.5) * ui.fx.shake);
  }
  if (app.screen === 'title') drawTitleScreen(ctx, ui, app.lordIndex);
  else if (app.screen === 'collection') drawCollectionScreen(ctx, ui);
  else if (app.screen === 'bonds') drawBondsScreen(ctx, ui);
  else if (app.screen === 'lords') drawLordsScreen(ctx, ui, app.lordIndex);
  else if (app.screen === 'help') drawHelpScreen(ctx, ui);
  else if (app.screen === 'win' && app.state) drawWinScreen(ctx, app.state, ui);
  else if (app.screen === 'loss' && app.state) drawLossScreen(ctx, app.state, ui);
  else if (app.state) drawTable(ctx, app.state, ui);
  else drawTitleScreen(ctx, ui, app.lordIndex);
  drawFx(ctx, ui.fx);
  ctx.restore();
  requestAnimationFrame(render);
}

// Screenshot + cold-play hooks: ?shot=cover|title|win|loss, ?autotest=win|loss.
function bootFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'cover') {
    app.state = stageCoverDuel();
    app.screen = 'table';
    ui.flip = { lane: 1, t: 0.32 };
    burstSparks(ui.fx, LANE_CENTERS[1], LANE_Y + 130, '#4ff2e0', 70, 4.6);
    burstSparks(ui.fx, LANE_CENTERS[0], LANE_Y + 130, '#ffb03a', 46, 3.8);
    burstSparks(ui.fx, LANE_CENTERS[2], LANE_Y + 130, '#a06bff', 46, 3.8);
    floatingText(ui.fx, LANE_CENTERS[1], LANE_Y + 62, '⚠ DEBT FLIPS!', '#ff8fa0', 34);
    floatingText(ui.fx, 240, 86, '-6', '#ffd23c', 40);
    announce('Cover: mid-duel, a Mirror loan flipping.');
  } else if (shot === 'win') {
    app.state = stageWinDuel();
    app.screen = 'win';
    coinRain(ui.fx, 1280);
  } else if (shot === 'loss') {
    app.state = stageLossDuel();
    app.screen = 'loss';
  } else if (shot === 'title') {
    app.screen = 'title';
    app.lordIndex = 8;
  }
  const autotest = params.get('autotest');
  if (autotest === 'win' || autotest === 'loss') {
    const wanted = autotest === 'win' ? 'player' : 'foe';
    const lordIndex = autotest === 'win' ? 0 : 11;
    for (let seed = 1; seed < 400; seed++) {
      const state = createDuel(lordIndex, seed * 131);
      const result = coldPlayDuel(state);
      if (result.winner === wanted) {
        app.state = state;
        app.lordIndex = lordIndex;
        app.screen = wanted === 'player' ? 'win' : 'loss';
        if (wanted === 'player') coinRain(ui.fx, 1280);
        announce(`AUTOTEST ${autotest} seed=${seed * 131} rounds=${result.rounds} life=${result.playerLife}-${result.foeLife} flips=${result.stats.flips} binds=${result.stats.binds} bonds=${result.stats.bonds}`);
        document.title = `AUTOTEST-${autotest}-${result.rounds}`;
        break;
      }
    }
  }
}

window.__mirrorDebt = { app, startDuel, coldPlayDuel, createDuel };
bootFromQuery();
requestAnimationFrame(render);
