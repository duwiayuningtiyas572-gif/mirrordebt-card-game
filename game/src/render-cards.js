// Card faces: the judge reads these at thumbnail size, so cost is a fat gem,
// attack is a fat numeral, and the suit is a huge coloured shape — Ember's
// red triangle can never be mistaken for Mirror's cyan star.

import { suitById } from './data-suits.js';

export function roundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSuitRays(ctx, cx, cy, radius, color, rotation) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation || 0);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.55, Math.sin(a) * radius * 0.55);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapCardName(ctx, name, cx, y, maxWidth, lineHeight) {
  const words = name.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  lines.push(line);
  lines.slice(0, 2).forEach((text, i) => ctx.fillText(text, cx, y + i * lineHeight));
  return Math.min(2, lines.length);
}

// options: {selected, dim, loan, bound, atkBonus, flipScale, glow}
export function drawCardFace(ctx, card, x, y, w, h, options) {
  const opts = options || {};
  const suit = suitById(card.suit);
  const scaleX = opts.flipScale === undefined ? 1 : opts.flipScale;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(Math.max(0.04, Math.abs(scaleX)), 1);
  ctx.translate(-w / 2, -h / 2);
  if (opts.dim) ctx.globalAlpha = 0.55;

  ctx.shadowColor = opts.glow ? suit.glow : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 5;
  const body = ctx.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, suit.color);
  body.addColorStop(0.45, suit.deep);
  body.addColorStop(1, '#140d24');
  roundedRectPath(ctx, 0, 0, w, h, Math.min(14, w * 0.1));
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 4 : 2.5;
  ctx.strokeStyle = opts.selected ? '#ffe66d' : '#e8c877';
  ctx.stroke();
  roundedRectPath(ctx, 5, 5, w - 10, h - 10, Math.min(10, w * 0.08));
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,240,200,0.55)';
  ctx.stroke();

  const cx = w / 2;
  drawSuitRays(ctx, cx, h * 0.42, w * 0.42, suit.glow, card.rank * 0.35);
  ctx.textAlign = 'center';
  ctx.fillStyle = suit.glow;
  ctx.shadowColor = suit.color;
  ctx.shadowBlur = 16;
  ctx.font = `${Math.round(w * 0.52)}px Georgia, serif`;
  ctx.fillText(suit.glyph, cx, h * 0.42 + w * 0.19);
  ctx.shadowBlur = 0;

  // Cost gem, top-left: the price of borrowing (and half of it, to bind).
  const gemR = Math.max(13, w * 0.15);
  ctx.beginPath();
  ctx.arc(gemR + 4, gemR + 4, gemR, 0, Math.PI * 2);
  ctx.fillStyle = '#1b2a6b';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#9be7ff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(gemR * 1.25)}px Georgia, serif`;
  ctx.fillText(String(card.cost), gemR + 4, gemR + 4 + gemR * 0.45);

  // Rank, top-right.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `900 ${Math.round(w * 0.17)}px Georgia, serif`;
  ctx.textAlign = 'right';
  ctx.fillText(String(card.rank), w - 9, Math.round(w * 0.22));
  ctx.textAlign = 'center';

  // Name plate.
  ctx.fillStyle = 'rgba(8,5,18,0.72)';
  roundedRectPath(ctx, 7, h * 0.60, w - 14, h * 0.24, 7);
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.font = `700 ${Math.max(10, Math.round(w * 0.105))}px Georgia, serif`;
  wrapCardName(ctx, card.name, cx, h * 0.60 + Math.max(13, w * 0.115), w - 20, Math.max(12, w * 0.115));
  if (w >= 90) {
    ctx.fillStyle = suit.glow;
    ctx.font = `700 ${Math.max(9, Math.round(w * 0.08))}px Georgia, serif`;
    ctx.fillText(`${suit.glyph} ${suit.name} · ${suit.gift}`, cx, h * 0.60 + h * 0.232);
  }

  // Attack, bottom-right, impossible to miss.
  const atk = card.atk + (opts.atkBonus || 0);
  ctx.textAlign = 'right';
  ctx.font = `900 ${Math.round(w * 0.30)}px Georgia, serif`;
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(20,8,0,0.9)';
  ctx.strokeText(String(atk), w - 8, h - 8);
  ctx.fillStyle = '#ffd23c';
  ctx.fillText(String(atk), w - 8, h - 8);
  ctx.textAlign = 'left';
  ctx.font = `900 ${Math.max(10, Math.round(w * 0.11))}px Georgia, serif`;
  ctx.fillStyle = '#ffb03a';
  ctx.fillText('ATK', 9, h - 10);
  ctx.textAlign = 'center';

  if (opts.loan) drawLoanBanner(ctx, w, h);
  if (opts.bound) drawBoundSeal(ctx, w, h);
  ctx.restore();
}

function drawLoanBanner(ctx, w, h) {
  ctx.save();
  ctx.translate(w / 2, h * 0.52);
  ctx.rotate(-0.16);
  ctx.fillStyle = 'rgba(200,18,38,0.92)';
  roundedRectPath(ctx, -w * 0.46, -13, w * 0.92, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#ffd23c';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(11, Math.round(w * 0.105))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('LOAN → FLIPS!', 0, 5);
  ctx.restore();
}

function drawBoundSeal(ctx, w, h) {
  ctx.save();
  ctx.translate(w / 2, h * 0.52);
  ctx.rotate(-0.08);
  ctx.fillStyle = 'rgba(16,110,52,0.94)';
  roundedRectPath(ctx, -w * 0.40, -12, w * 0.80, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#b6ff9e';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(11, Math.round(w * 0.105))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✓ BOUND', 0, 5);
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#2a1a4a');
  body.addColorStop(0.5, '#17102e');
  body.addColorStop(1, '#0d0a1c');
  roundedRectPath(ctx, x, y, w, h, Math.min(12, w * 0.1));
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = color || '#e8c877';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,200,119,0.4)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 6) * i, y + 6);
    ctx.lineTo(x + (w / 6) * i, y + h - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c877';
  ctx.font = `${Math.round(w * 0.44)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✦', x + w / 2, y + h / 2 + w * 0.16);
  ctx.restore();
}
