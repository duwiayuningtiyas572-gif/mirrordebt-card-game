// Procedural WebAudio: card snaps, coin chimes, the low toll when a debt
// flips. No audio files, nothing loads over the network, M mutes.

let audioContext = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, duration, type, gainValue, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playCardSnap() { tone(520, 0.09, 'triangle', 0.1, 180); }
export function playCoinChime() { tone(1180, 0.16, 'sine', 0.07); tone(1560, 0.22, 'sine', 0.05); }
export function playBindSeal() { tone(392, 0.2, 'sine', 0.09); tone(587, 0.28, 'sine', 0.08); }
export function playDebtToll() { tone(147, 0.55, 'sine', 0.14, 98); tone(220, 0.4, 'triangle', 0.06, 147); }
export function playShatter() { tone(1900, 0.12, 'square', 0.03, 700); tone(2400, 0.09, 'square', 0.02, 900); }
export function playWinFlourish() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 130)); }
export function playLossToll() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.1), i * 180)); }
