// The table: a candle-lit debt parlour. Foe hand face-up at the top, three
// lanes in the middle with loan/bound banners, your hand fanned at the
// bottom, life and energy as fat numerals on both sides. Every clickable
// thing registers a hit region as it draws, so input never guesses geometry.

import { suitById } from './data-suits.js';
import { laneCardAtk } from './engine-state.js';
import { drawCardFace, drawCardBack, roundedRectPath } from './render-cards.js';

export const TABLE_W = 1280;
export const TABLE_H = 720;
export const LANE_CENTERS = [395, 640, 885];
export const LANE_Y = 182;
export const LANE_W = 196;
export const LANE_H = 258;
export const LANE_CARD_W = 150;
export const LANE_CARD_H = 208;
export const HAND_Y = 548;
export const HAND_CARD_W = 108;
export const HAND_CARD_H = 150;

export function registerHit(ui, x, y, w, h, action, data) {
  ui.hits.push({ x, y, w, h, action, data });
}

export function drawPanel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundedRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || 'rgba(16,11,32,0.88)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232,200,119,0.75)';
  ctx.stroke();
  roundedRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 11);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(232,200,119,0.28)';
  ctx.stroke();
  ctx.restore();
}

export function drawButton(ctx, ui, x, y, w, h, label, action, data, style) {
  const hot = ui.hover && ui.hover.action === action && JSON.stringify(ui.hover.data) === JSON.stringify(data);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (style === 'danger') { grad.addColorStop(0, '#e0344a'); grad.addColorStop(1, '#7a1020'); }
  else if (style === 'gold') { grad.addColorStop(0, '#ffd23c'); grad.addColorStop(1, '#b97e10'); }
  else if (style === 'green') { grad.addColorStop(0, '#2fae5f'); grad.addColorStop(1, '#14532d'); }
  else { grad.addColorStop(0, '#3a2a6e'); grad.addColorStop(1, '#1c1238'); }
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = hot ? 3.5 : 2;
  ctx.strokeStyle = hot ? '#ffffff' : 'rgba(255,240,200,0.85)';
  ctx.stroke();
  ctx.fillStyle = style === 'gold' ? '#2a1a00' : '#ffffff';
  ctx.font = `900 ${Math.min(24, Math.round(h * 0.42))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + Math.min(8, h * 0.15));
  ctx.restore();
  registerHit(ui, x, y, w, h, action, data);
}

// Pre-rendered felt: deep teal-violet cloth, gold thread speckle, vignette.
let feltCanvas = null;
export function drawFeltBackground(ctx, time) {
  if (!feltCanvas) {
    feltCanvas = document.createElement('canvas');
    feltCanvas.width = TABLE_W;
    feltCanvas.height = TABLE_H;
    const f = feltCanvas.getContext('2d');
    const base = f.createRadialGradient(640, 330, 120, 640, 360, 820);
    base.addColorStop(0, '#1d4a4a');
    base.addColorStop(0.45, '#123332');
    base.addColorStop(0.8, '#0c1f2e');
    base.addColorStop(1, '#070d1a');
    f.fillStyle = base;
    f.fillRect(0, 0, TABLE_W, TABLE_H);
    let seed = 1234567;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let i = 0; i < 9000; i++) {
      f.fillStyle = rand() > 0.5 ? 'rgba(255,230,170,0.05)' : 'rgba(0,0,0,0.13)';
      f.fillRect(rand() * TABLE_W, rand() * TABLE_H, 2, 2);
    }
    f.strokeStyle = 'rgba(232,200,119,0.20)';
    f.lineWidth = 2;
    f.beginPath(); f.ellipse(640, 360, 560, 300, 0, 0, Math.PI * 2); f.stroke();
    f.beginPath(); f.ellipse(640, 360, 500, 262, 0, 0, Math.PI * 2); f.stroke();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      f.fillStyle = 'rgba(232,200,119,0.35)';
      f.beginPath();
      f.arc(640 + Math.cos(a) * 560, 360 + Math.sin(a) * 300, 3, 0, Math.PI * 2);
      f.fill();
    }
    const vignette = f.createRadialGradient(640, 360, 420, 640, 360, 900);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
    f.fillStyle = vignette;
    f.fillRect(0, 0, TABLE_W, TABLE_H);
  }
  ctx.drawImage(feltCanvas, 0, 0);
  // Candle glow breathing at the corners.
  const glow = 0.10 + Math.sin(time * 0.002) * 0.025;
  for (const [gx, gy] of [[70, 60], [1210, 60], [70, 660], [1210, 660]]) {
    const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, 190);
    g.addColorStop(0, `rgba(255,176,58,${glow + 0.08})`);
    g.addColorStop(1, 'rgba(255,176,58,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - 190, gy - 190, 380, 380);
  }
}

function drawLifeBar(ctx, x, y, w, life, color) {
  ctx.save();
  roundedRectPath(ctx, x, y, w, 16, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, life / 40));
  if (frac > 0) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, color);
    grad.addColorStop(1, '#ffd23c');
    roundedRectPath(ctx, x + 2, y + 2, (w - 4) * frac, 12, 6);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,240,200,0.7)';
  roundedRectPath(ctx, x, y, w, 16, 8);
  ctx.stroke();
  ctx.restore();
}

function drawEnergyPips(ctx, x, y, energy) {
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(x + i * 24, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < energy ? '#4ff2e0' : 'rgba(255,255,255,0.14)';
    if (i < energy) { ctx.shadowColor = '#4ff2e0'; ctx.shadowBlur = 9; }
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
}

function drawSideHud(ctx, state, who, x, y, w, h) {
  const side = who === 'player' ? state.player : state.foe;
  drawPanel(ctx, x, y, w, h);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = who === 'player' ? '#9be7ff' : state.lord.color;
  ctx.font = '900 19px Georgia, serif';
  const title = who === 'player' ? 'YOU — the borrower' : state.lord.name;
  ctx.fillText(title.slice(0, 26), x + 16, y + 28);
  if (who === 'foe') {
    ctx.fillStyle = 'rgba(255,247,224,0.75)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(state.lord.title, x + 16, y + 48);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px Georgia, serif';
  ctx.fillText(String(Math.max(0, side.life)), x + 14, y + h - 18);
  ctx.font = '900 16px Georgia, serif';
  ctx.fillStyle = '#ffb3c2';
  ctx.fillText('♥ LIFE', x + 92, y + h - 42);
  ctx.fillStyle = '#c8fff6';
  ctx.fillText(`⛨ ${side.shield}`, x + 92, y + h - 18);
  drawLifeBar(ctx, x + 150, y + h - 52, w - 166, side.life, who === 'player' ? '#2fb7ff' : '#ff5a3c');
  drawEnergyPips(ctx, x + 162, y + h - 22, side.energy);
  ctx.restore();
}

function drawFoeHand(ctx, state, ui) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,247,224,0.9)';
  ctx.font = '900 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("LORD'S HAND — FACE-UP, READ IT", 640, 24);
  ctx.restore();
  const hand = state.foe.hand;
  const cardW = 80;
  const cardH = 112;
  const totalW = hand.length * 86;
  hand.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * 86;
    const targeted = state.intent && state.intent.cardName === card.name;
    drawCardFace(ctx, card, x, 32, cardW, cardH, { glow: targeted, dim: card.cost > state.foe.energy + 2 });
    if (targeted) {
      ctx.save();
      ctx.fillStyle = '#ffd23c';
      ctx.font = '900 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('▼ INTENT', x + cardW / 2, 160);
      ctx.restore();
    }
  });
  void ui;
}

function drawIntentBanner(ctx, state) {
  if (!state.intent) return;
  drawPanel(ctx, 300, 146, 680, 30, 'rgba(60,10,24,0.92)');
  ctx.save();
  ctx.fillStyle = '#ffd9de';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.intent.text.slice(0, 86), 640, 167);
  ctx.restore();
}

function drawLanes(ctx, state, ui) {
  const laneNames = ['LANE I', 'LANE II', 'LANE III'];
  state.lanes.forEach((lane, i) => {
    const cx = LANE_CENTERS[i];
    const x = cx - LANE_W / 2;
    const flash = ui.fx.flashes.find((f) => f.laneIndex === i);
    ctx.save();
    roundedRectPath(ctx, x, LANE_Y, LANE_W, LANE_H, 18);
    const grad = ctx.createLinearGradient(0, LANE_Y, 0, LANE_Y + LANE_H);
    grad.addColorStop(0, 'rgba(24,16,48,0.92)');
    grad.addColorStop(1, 'rgba(10,8,24,0.94)');
    ctx.fillStyle = grad;
    ctx.fill();
    if (flash) {
      ctx.globalAlpha = flash.life * 0.5;
      ctx.fillStyle = flash.color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    const playable = state.selected >= 0 && state.turn === 'player' && !state.winner;
    ctx.lineWidth = playable ? 3.5 : 2;
    ctx.strokeStyle = playable ? '#ffe66d' : 'rgba(232,200,119,0.8)';
    ctx.stroke();
    ctx.fillStyle = '#e8c877';
    ctx.font = '900 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(laneNames[i], cx, LANE_Y + 22);
    ctx.restore();

    const cardX = cx - LANE_CARD_W / 2;
    const cardY = LANE_Y + 30;
    if (lane) {
      const flipping = ui.flip && ui.flip.lane === i;
      drawCardFace(ctx, lane.card, cardX, cardY, LANE_CARD_W, LANE_CARD_H, {
        loan: !lane.bound,
        bound: lane.bound,
        atkBonus: lane.atkBonus,
        glow: true,
        flipScale: flipping ? Math.cos(ui.flip.t * Math.PI) : 1,
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '900 15px Georgia, serif';
      if (lane.bound) {
        ctx.fillStyle = '#b6ff9e';
        ctx.fillText(`${lane.owner === 'player' ? 'YOURS' : "LORD'S"} · strikes ${Math.ceil(laneCardAtk(lane) / 2)}/turn`, cx, LANE_Y + LANE_H - 8);
      } else {
        const pulse = 0.75 + Math.sin(ui.time * 0.008) * 0.25;
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#ff8fa0';
        ctx.fillText(lane.owner === 'player'
          ? `⚠ FLIPS ON YOU FOR ${lane.card.atk}!`
          : `↩ FLIPS ON THE LORD FOR ${lane.card.atk}`, cx, LANE_Y + LANE_H - 8);
      }
      if (lane.bondName) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(8,5,18,0.85)';
        roundedRectPath(ctx, cx - 62, cardY + 4, 124, 20, 9);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,210,60,0.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#ffd23c';
        ctx.font = '700 11px Georgia, serif';
        ctx.fillText(lane.bondName, cx, cardY + 18);
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(232,200,119,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      roundedRectPath(ctx, cardX, cardY, LANE_CARD_W, LANE_CARD_H, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,247,224,0.55)';
      ctx.font = '900 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', cx, cardY + 92);
      ctx.font = '700 15px Georgia, serif';
      ctx.fillText('empty lane', cx, cardY + 122);
      ctx.font = '13px Georgia, serif';
      ctx.fillText('borrow a card here', cx, cardY + 144);
      ctx.restore();
    }
    registerHit(ui, x, LANE_Y, LANE_W, LANE_H, 'lane', i);
  });
}

function drawLeftLedger(ctx, state) {
  drawPanel(ctx, 20, LANE_Y, 252, LANE_H);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23c';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('HOW DEBT WORKS', 36, LANE_Y + 26);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '14px Georgia, serif';
  const lines = [
    '1. Play a card: it hits the',
    '   Lord NOW, as a loan.',
    '2. Next turn it FLIPS and',
    '   hits YOU, then shatters.',
    '3. Escape: BIND (half cost)',
    '   or BOND a 2nd card on it.',
    '4. Challenge foe lanes with',
    '   a stronger / counter card.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 36, LANE_Y + 50 + i * 19));
  ctx.fillStyle = '#9be7ff';
  ctx.font = '900 14px Georgia, serif';
  ctx.fillText('LEDGER', 36, LANE_Y + 216);
  ctx.fillStyle = 'rgba(255,247,224,0.82)';
  ctx.font = '12px Georgia, serif';
  state.log.slice(-2).forEach((line, i) => ctx.fillText(line.slice(0, 38), 36, LANE_Y + 234 + i * 15));
  ctx.restore();
}

function drawRightLedger(ctx, state, ui) {
  drawPanel(ctx, 1008, LANE_Y, 252, LANE_H);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23c';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText(`ROUND ${state.round} · DECK ${state.deck.length}`, 1024, LANE_Y + 26);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Score  you ${state.player.score} — lord ${state.foe.score}`, 1024, LANE_Y + 50);
  ctx.fillText(`Flips suffered: ${state.stats.flips}`, 1024, LANE_Y + 72);
  ctx.fillText(`Binds ${state.stats.binds} · Bonds ${state.stats.bonds}`, 1024, LANE_Y + 94);
  const selected = state.player.hand[state.selected];
  if (selected) {
    const suit = suitById(selected.suit);
    ctx.fillStyle = suit.glow;
    ctx.font = '900 16px Georgia, serif';
    ctx.fillText(selected.name.slice(0, 24), 1024, LANE_Y + 126);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`Cost ${selected.cost} · ATK ${selected.atk} · bind ${Math.ceil(selected.cost / 2)}`, 1024, LANE_Y + 148);
    ctx.fillText(`${suit.gift}: ${suit.giftText}`.slice(0, 34), 1024, LANE_Y + 170);
    ctx.fillStyle = '#ff8fa0';
    ctx.fillText(`Unbound, it flips for ${selected.atk}.`, 1024, LANE_Y + 192);
  } else {
    ctx.fillStyle = 'rgba(255,247,224,0.8)';
    ctx.fillText('Pick a card (click or 1–7),', 1024, LANE_Y + 126);
    ctx.fillText('then a lane (click or Q/W/E).', 1024, LANE_Y + 148);
    ctx.fillText('Click your loan + BIND, or', 1024, LANE_Y + 170);
    ctx.fillText('bond a second card onto it.', 1024, LANE_Y + 192);
  }
  ctx.restore();
  const bindLane = state.lanes.findIndex((lane) => lane && lane.owner === 'player' && !lane.bound);
  if (bindLane >= 0 && state.turn === 'player' && !state.winner) {
    const cost = Math.ceil(state.lanes[bindLane].card.cost / 2);
    drawButton(ctx, ui, 1024, LANE_Y + 206, 220, 40, `BIND LANE ${['I', 'II', 'III'][bindLane]} · ${cost}◆`, 'bind', bindLane, 'green');
  }
}

function drawPlayerHand(ctx, state, ui) {
  const hand = state.player.hand;
  const gap = hand.length > 5 ? 104 : 118;
  const totalW = hand.length * gap;
  hand.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * gap;
    const lift = state.selected === i ? -26 : 0;
    const affordable = card.cost <= state.player.energy;
    drawCardFace(ctx, card, x, HAND_Y + lift, HAND_CARD_W, HAND_CARD_H, {
      selected: state.selected === i,
      dim: !affordable,
      glow: state.selected === i,
    });
    ctx.save();
    ctx.fillStyle = '#0d0a1c';
    ctx.beginPath();
    ctx.arc(x + 14, HAND_Y + lift - 2, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd23c';
    ctx.fill();
    ctx.fillStyle = '#2a1a00';
    ctx.font = '900 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 14, HAND_Y + lift + 3);
    ctx.restore();
    registerHit(ui, x, HAND_Y + lift, HAND_CARD_W, HAND_CARD_H, 'hand', i);
  });
}

export function drawTable(ctx, state, ui) {
  drawFeltBackground(ctx, ui.time);
  drawSideHud(ctx, state, 'foe', 20, 16, 320, 118);
  drawPanel(ctx, 1008, 16, 252, 118);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23c';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillText('MIRRORDEBT', 1134, 48);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('144 cards · 8 suits · 36 bonds', 1134, 70);
  ctx.fillText('12 Debt Lords · 3 lanes', 1134, 88);
  ctx.fillStyle = '#9be7ff';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText(state.turn === 'player' ? '● YOUR TURN' : '● LORD IS PLAYING…', 1134, 112);
  ctx.restore();
  drawCardBack(ctx, 968, 30, 34, 48, state.lord.color);
  drawFoeHand(ctx, state, ui);
  drawIntentBanner(ctx, state);
  drawLeftLedger(ctx, state);
  drawLanes(ctx, state, ui);
  drawRightLedger(ctx, state, ui);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0';
  ctx.font = '700 18px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 6;
  ctx.fillText(state.message.slice(0, 92), 640, 472);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(255,247,224,0.75)';
  ctx.fillText('Click card → click lane · keys 1–7 + Q/W/E · B bind · Space end turn · C collection · M mute', 640, 496);
  ctx.restore();

  drawSideHud(ctx, state, 'player', 20, 512, 320, 188);
  drawPlayerHand(ctx, state, ui);
  if (state.turn === 'player' && !state.winner) {
    drawButton(ctx, ui, 1008, 540, 252, 64, 'END TURN ▸', 'endTurn', null, 'danger');
  } else {
    drawButton(ctx, ui, 1008, 540, 252, 64, 'LORD PLAYING…', 'noop', null, 'plain');
  }
  drawButton(ctx, ui, 1008, 616, 120, 44, '☰ MENU', 'menu', null, 'plain');
  drawButton(ctx, ui, 1140, 616, 120, 44, '? HOW', 'help', null, 'plain');

  // Ghost cards sliding from hand to lane.
  for (const ghost of ui.ghosts) {
    const t = ghost.t;
    const x = ghost.x0 + (ghost.x1 - ghost.x0) * t;
    const y = ghost.y0 + (ghost.y1 - ghost.y0) * t - Math.sin(t * Math.PI) * 60;
    drawCardFace(ctx, ghost.card, x, y, LANE_CARD_W, LANE_CARD_H, { glow: true, flipScale: Math.cos(t * Math.PI * 0.5) });
  }
}
