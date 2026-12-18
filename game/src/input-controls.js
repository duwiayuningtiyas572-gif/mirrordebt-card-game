// Mouse and keyboard, both first-class: click a card then a lane, or drive
// the whole duel from keys 1-7, Q/W/E, B and Space. Hit regions are the ones
// the renderer registered this frame, topmost last-drawn wins.

export function hitAt(ui, x, y) {
  for (let i = ui.hits.length - 1; i >= 0; i--) {
    const hit = ui.hits[i];
    if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) return hit;
  }
  return null;
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export function attachMouse(canvas, ui, onAction) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    ui.hover = hitAt(ui, point.x, point.y);
    canvas.style.cursor = ui.hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const hit = hitAt(ui, point.x, point.y);
    if (hit) onAction(hit.action, hit.data);
  });
}

export function keyToAction(key) {
  const lower = key.toLowerCase();
  if (/^[1-7]$/.test(lower)) return { action: 'hand', data: Number(lower) - 1 };
  if (lower === 'q') return { action: 'lane', data: 0 };
  if (lower === 'w') return { action: 'lane', data: 1 };
  if (lower === 'e') return { action: 'lane', data: 2 };
  if (lower === 'b') return { action: 'bindKey', data: null };
  if (lower === ' ') return { action: 'endTurn', data: null };
  if (lower === 'enter') return { action: 'duel', data: null };
  if (lower === 'c') return { action: 'collection', data: null };
  if (lower === 'm') return { action: 'mute', data: null };
  if (lower === 'escape') return { action: 'menu', data: null };
  if (lower === 'h') return { action: 'help', data: null };
  return null;
}

export function attachKeyboard(onAction) {
  window.addEventListener('keydown', (event) => {
    const mapped = keyToAction(event.key);
    if (!mapped) return;
    if (event.key === ' ') event.preventDefault();
    onAction(mapped.action, mapped.data);
  });
}
