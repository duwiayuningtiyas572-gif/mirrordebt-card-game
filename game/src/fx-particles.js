// Table feel: bursts of suit-coloured sparks, floating damage numbers, coin
// rain on a win, and a short screen shake when a debt lands. Everything here
// is cosmetic and driven by engine events, never by game logic.

export function createFx() {
  return { particles: [], floaters: [], shake: 0, flashes: [] };
}

export function burstSparks(fx, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = (0.4 + Math.random()) * (speed || 3);
    fx.particles.push({
      x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 1.2,
      life: 1, decay: 0.012 + Math.random() * 0.02, size: 2 + Math.random() * 4, color,
    });
  }
}

export function coinRain(fx, width) {
  for (let i = 0; i < 140; i++) {
    fx.particles.push({
      x: Math.random() * width, y: -20 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 1.4, vy: 2 + Math.random() * 3.4,
      life: 1, decay: 0.004, size: 4 + Math.random() * 6,
      color: ['#ffd23c', '#fff3a6', '#ffb03a', '#4ff2e0'][i % 4], coin: true,
    });
  }
}

export function floatingText(fx, x, y, text, color, size) {
  fx.floaters.push({ x, y, text, color: color || '#ffffff', size: size || 30, life: 1 });
}

export function flashLane(fx, laneIndex, color) {
  fx.flashes.push({ laneIndex, color, life: 1 });
}

export function shakeTable(fx, amount) {
  fx.shake = Math.max(fx.shake, amount);
}

export function updateFx(fx) {
  for (const p of fx.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += p.coin ? 0.02 : 0.09; p.life -= p.decay;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0 && p.y < 780);
  for (const f of fx.floaters) { f.y -= 0.9; f.life -= 0.014; }
  fx.floaters = fx.floaters.filter((f) => f.life > 0);
  for (const f of fx.flashes) f.life -= 0.03;
  fx.flashes = fx.flashes.filter((f) => f.life > 0);
  fx.shake *= 0.86;
  if (fx.shake < 0.1) fx.shake = 0;
}

export function drawFx(ctx, fx) {
  for (const p of fx.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    if (p.coin) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.62, p.x * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,72,0,0.7)';
      ctx.stroke();
    } else {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const f of fx.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
    ctx.font = `900 ${f.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10,6,20,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}
