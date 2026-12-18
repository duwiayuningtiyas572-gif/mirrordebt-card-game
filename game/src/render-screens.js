// Screens around the duel: title with the one reversed rule, win flourish,
// loss toll, and the three catalogues that prove the inventory — all 144
// cards, all 36 bonds, all 12 Debt Lords, browsable in the game itself.

import { SUITS } from './data-suits.js';
import { CARD_CATALOGUE } from './data-cards.js';
import { BOND_CATALOGUE } from './data-bonds.js';
import { DEBT_LORDS } from './data-lords.js';
import { drawCardFace, roundedRectPath } from './render-cards.js';
import { drawFeltBackground, drawPanel, drawButton, registerHit } from './render-table.js';

function bigTitle(ctx, text, y, size, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 ${size}px Georgia, serif`;
  ctx.lineWidth = Math.max(4, size / 14);
  ctx.strokeStyle = 'rgba(8,5,18,0.9)';
  ctx.strokeText(text, 640, y);
  const grad = ctx.createLinearGradient(0, y - size, 0, y);
  grad.addColorStop(0, '#fff3a6');
  grad.addColorStop(0.55, color || '#ffd23c');
  grad.addColorStop(1, '#b97e10');
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(255,176,58,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillText(text, 640, y);
  ctx.restore();
}

function centreText(ctx, text, y, size, color, italic) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `${italic ? 'italic ' : ''}700 ${size}px Georgia, serif`;
  ctx.fillStyle = color || '#fff7e0';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 6;
  ctx.fillText(text, 640, y);
  ctx.restore();
}

export function drawTitleScreen(ctx, ui, lordIndex) {
  drawFeltBackground(ctx, ui.time);
  // Fanned hero cards: a loan, a bond, a bound seal.
  const hero = [CARD_CATALOGUE[17], CARD_CATALOGUE[71], CARD_CATALOGUE[125]];
  const poses = [[300, 210, -0.22], [565, 168, 0], [830, 210, 0.22]];
  hero.forEach((card, i) => {
    ctx.save();
    ctx.translate(poses[i][0] + 75, poses[i][1] + 104);
    ctx.rotate(poses[i][2] + Math.sin(ui.time * 0.001 + i) * 0.02);
    ctx.translate(-75, -104);
    drawCardFace(ctx, card, 0, 0, 150, 208, {
      glow: true, loan: i === 0, bound: i === 2,
    });
    ctx.restore();
  });
  bigTitle(ctx, 'MIRRORDEBT', 118, 92);
  centreText(ctx, 'Every card you play attacks you next turn — unless you bind it.', 158, 27, '#ffd9de');
  centreText(ctx, '144 cards · 8 suits · 36 bonds · 12 Debt Lords · 3 lanes · 40 life', 486, 22, '#9be7ff');
  const lord = DEBT_LORDS[lordIndex];
  centreText(ctx, `Next duel: ${lord.name}, ${lord.title} — “${lord.quote}”`, 518, 17, '#fff7e0', true);
  drawButton(ctx, ui, 490, 538, 300, 66, '▶  DUEL THE LORD', 'duel', null, 'gold');
  drawButton(ctx, ui, 250, 620, 210, 50, '12 DEBT LORDS', 'lords', null, 'plain');
  drawButton(ctx, ui, 480, 620, 210, 50, '144 CARDS', 'collection', null, 'plain');
  drawButton(ctx, ui, 710, 620, 210, 50, '36 BONDS', 'bonds', null, 'plain');
  drawButton(ctx, ui, 940, 620, 150, 50, '? HOW', 'help', null, 'plain');
  centreText(ctx, 'Mouse + keyboard · Enter to duel · the Lord\'s hand and intent are always face-up', 700, 15, 'rgba(255,247,224,0.7)');
}

function drawDuelStats(ctx, state, y) {
  const rows = [
    ['Damage dealt', state.stats.dealt], ['Damage taken', state.stats.taken],
    ['Flips suffered', state.stats.flips], ['Loans bound', state.stats.binds],
    ['Bonds sealed', state.stats.bonds], ['Challenges', state.stats.challenges],
    ['Rounds', state.round], ['Score', `${state.player.score} — ${state.foe.score}`],
  ];
  drawPanel(ctx, 440, y, 400, 196);
  ctx.save();
  ctx.font = '700 17px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,247,224,0.8)';
    ctx.fillText(label, 466 + col * 196, y + 36 + row * 42);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd23c';
    ctx.font = '900 20px Georgia, serif';
    ctx.fillText(String(value), 640 + col * 196 - 14, y + 36 + row * 42);
    ctx.font = '700 17px Georgia, serif';
  });
  ctx.restore();
}

export function drawWinScreen(ctx, state, ui) {
  drawFeltBackground(ctx, ui.time);
  const hero = CARD_CATALOGUE[125];
  ctx.save();
  ctx.translate(640, 262);
  ctx.rotate(Math.sin(ui.time * 0.002) * 0.05);
  drawCardFace(ctx, hero, -80, -112, 160, 224, { glow: true, bound: true });
  ctx.restore();
  bigTitle(ctx, 'DEBT COLLECTED!', 112, 76);
  centreText(ctx, `${state.lord.name} cannot pay. Life ${Math.max(0, state.player.life)} — ${Math.max(0, state.foe.life)}.`, 152, 23, '#b6ff9e');
  centreText(ctx, state.endReason, 392, 18, '#fff7e0', true);
  drawDuelStats(ctx, state, 412);
  const hasNext = state.lordIndex < DEBT_LORDS.length - 1;
  drawButton(ctx, ui, 380, 628, 250, 58, hasNext ? 'NEXT LORD ▸' : 'DUEL AGAIN', 'nextLord', null, 'gold');
  drawButton(ctx, ui, 660, 628, 250, 58, '☰ TITLE', 'menu', null, 'plain');
}

export function drawLossScreen(ctx, state, ui) {
  drawFeltBackground(ctx, ui.time);
  // Cracked mirror: shards over a dimmed loan card.
  const hero = CARD_CATALOGUE[17];
  drawCardFace(ctx, hero, 560, 152, 160, 224, { loan: true, dim: true });
  ctx.save();
  ctx.strokeStyle = 'rgba(200,255,246,0.85)';
  ctx.lineWidth = 2.5;
  const cracks = [[640, 174, 590, 284], [640, 174, 700, 304], [640, 174, 640, 364], [590, 284, 700, 304], [700, 304, 640, 364]];
  for (const [x1, y1, x2, y2] of cracks) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo((x1 + x2) / 2 + 14, (y1 + y2) / 2); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
  bigTitle(ctx, 'THE DEBT COLLECTS', 104, 68, '#ff8fa0');
  centreText(ctx, `Life ${Math.max(0, state.player.life)} — ${Math.max(0, state.foe.life)}. Your own loans came home.`, 142, 22, '#ffd9de');
  centreText(ctx, state.endReason, 392, 18, '#fff7e0', true);
  drawDuelStats(ctx, state, 412);
  drawButton(ctx, ui, 380, 628, 250, 58, '↻ REMATCH', 'rematch', null, 'danger');
  drawButton(ctx, ui, 660, 628, 250, 58, '☰ TITLE', 'menu', null, 'plain');
}

export function drawCollectionScreen(ctx, ui) {
  drawFeltBackground(ctx, ui.time);
  bigTitle(ctx, 'THE 144 CARDS', 64, 48);
  centreText(ctx, '8 suits × 18 ranks — every card you can borrow, bond or be flipped by', 94, 18, '#9be7ff');
  SUITS.forEach((suit, row) => {
    const y = 112 + row * 68;
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = suit.glow;
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`${suit.glyph} ${suit.name}`, 138, y + 38);
    ctx.restore();
    for (let rank = 1; rank <= 18; rank++) {
      const card = CARD_CATALOGUE[row * 18 + rank - 1];
      const x = 152 + (rank - 1) * 60;
      ctx.save();
      roundedRectPath(ctx, x, y, 54, 62, 7);
      const grad = ctx.createLinearGradient(0, y, 0, y + 62);
      grad.addColorStop(0, suit.color);
      grad.addColorStop(1, suit.deep);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,200,0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 19px Georgia, serif';
      ctx.fillText(String(rank), x + 27, y + 24);
      ctx.font = '700 12px Georgia, serif';
      ctx.fillText(`${card.cost}◆ ATK${card.atk}`, x + 27, y + 44);
      ctx.font = '10px Georgia, serif';
      ctx.fillText(card.title.slice(0, 9), x + 27, y + 57);
      ctx.restore();
    }
  });
  drawButton(ctx, ui, 540, 664, 200, 44, '◂ BACK', 'menu', null, 'gold');
}

export function drawBondsScreen(ctx, ui) {
  drawFeltBackground(ctx, ui.time);
  bigTitle(ctx, 'THE 36 BONDS', 64, 48);
  centreText(ctx, 'Play a second card onto your loan: the bond binds it free, with a bonus', 94, 18, '#9be7ff');
  BOND_CATALOGUE.forEach((bond, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 52 + col * 198;
    const y = 116 + row * 86;
    const a = SUITS.find((s) => s.id === bond.suits[0]);
    const b = SUITS.find((s) => s.id === bond.suits[1]);
    drawPanel(ctx, x, y, 188, 76, 'rgba(16,11,32,0.9)');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 24px Georgia, serif';
    ctx.fillStyle = a.glow;
    ctx.fillText(a.glyph, x + 62, y + 32);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '900 16px Georgia, serif';
    ctx.fillText('+', x + 94, y + 32);
    ctx.fillStyle = b.glow;
    ctx.font = '900 24px Georgia, serif';
    ctx.fillText(b.glyph, x + 126, y + 32);
    ctx.fillStyle = '#ffd23c';
    ctx.font = '900 14px Georgia, serif';
    ctx.fillText(bond.name.slice(0, 26), x + 94, y + 54);
    ctx.fillStyle = 'rgba(255,247,224,0.8)';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(bond.bonusText.slice(0, 32), x + 94, y + 70);
    ctx.restore();
  });
  drawButton(ctx, ui, 540, 648, 200, 44, '◂ BACK', 'menu', null, 'gold');
}

export function drawLordsScreen(ctx, ui, selectedLord) {
  drawFeltBackground(ctx, ui.time);
  bigTitle(ctx, 'THE 12 DEBT LORDS', 60, 46);
  centreText(ctx, 'Same mirror rules, twelve temperaments — pick who holds your ledger', 90, 18, '#9be7ff');
  DEBT_LORDS.forEach((lord, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 44 + col * 304;
    const y = 108 + row * 168;
    drawPanel(ctx, x, y, 292, 156, i === selectedLord ? 'rgba(60,42,8,0.95)' : 'rgba(16,11,32,0.9)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 42, y + 46, 30, 0, Math.PI * 2);
    ctx.fillStyle = lord.color;
    ctx.fill();
    ctx.strokeStyle = '#e8c877';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#140d24';
    ctx.font = '900 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 42, y + 57);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px Georgia, serif';
    ctx.fillText(lord.name.slice(0, 24), x + 84, y + 38);
    ctx.fillStyle = lord.color;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(lord.title, x + 84, y + 60);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`Swing ${Math.round(lord.aggression * 10)} · Bind ${Math.round(lord.prudence * 10)} · Bond ${Math.round(lord.bondLove * 10)} · Challenge ${Math.round(lord.challenge * 10)}`, x + 18, y + 96);
    ctx.fillStyle = 'rgba(255,247,224,0.75)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(`“${lord.quote.slice(0, 44)}”`, x + 18, y + 122);
    if (i === selectedLord) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = '900 15px Georgia, serif';
      ctx.fillText('▶ NEXT DUEL', x + 18, y + 144);
    }
    ctx.restore();
    registerHit(ui, x, y, 292, 156, 'pickLord', i);
  });
  drawButton(ctx, ui, 420, 632, 200, 50, '▶ DUEL', 'duel', null, 'gold');
  drawButton(ctx, ui, 660, 632, 200, 50, '◂ BACK', 'menu', null, 'plain');
}

export function drawHelpScreen(ctx, ui) {
  drawFeltBackground(ctx, ui.time);
  bigTitle(ctx, 'HOW MIRRORDEBT WORKS', 72, 44);
  drawPanel(ctx, 190, 104, 900, 500);
  const lines = [
    ['THE ONE RULE', 'Every card you play strikes the Lord now — then flips next turn and strikes YOU, unless you bind it.'],
    ['BORROW', 'Click a hand card, then an empty lane. Cost ◆ is energy; ATK is damage now and damage owed. Suit gifts fire as it lands.'],
    ['BIND', 'Pay half the cost again this turn (B, or the BIND button). Bound cards never flip and strike every turn for half ATK.'],
    ['BOND', 'Play a second card onto your own lane. One of 36 suit bonds binds the loan free and pays a bonus.'],
    ['CHALLENGE', 'Play onto a Lord lane: stronger card (counter suits fight at +3) shatters it and takes the lane as a fresh loan.'],
    ['LOSE A CHALLENGE', 'Your card shatters and the defender binds for free. Never gift the Lord a free bind.'],
    ['READ THE LORD', 'His hand is face-up and his INTENT is announced every turn. Bind, block or bait against the plan you can see.'],
    ['WIN', 'Drop the Lord from 40 life to 0 before your own borrowed cards collect on you. 12 Lords, rising temperaments.'],
    ['KEYS', '1–7 pick a card · Q/W/E pick a lane · B bind · Space end turn · C collection · M mute · Esc menu.'],
  ];
  ctx.save();
  lines.forEach(([head, body], i) => {
    const y = 146 + i * 52;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23c';
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(head, 224, y);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(body.slice(0, 96), 224, y + 22);
  });
  ctx.restore();
  drawButton(ctx, ui, 540, 628, 200, 50, '◂ BACK', 'menu', null, 'gold');
}
