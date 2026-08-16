// ============================================
// AUDIO.JS — Procedural Sound via Web Audio API
// ============================================

let audioCtx = null;
let masterGain = null;
let musicEnabled = true;
let sfxEnabled = true;

export function initAudio() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioCtx.destination);
  } catch (e) {
    console.warn('Web Audio API not available');
  }
}

function ensureCtx() {
  if (!audioCtx) initAudio();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return !!audioCtx && sfxEnabled;
}

function playTone(freq, duration, type = 'sine', gainVal = 0.15, delay = 0) {
  if (!ensureCtx()) return;
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(gainVal, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + duration);
}

function playNoise(duration, gainVal = 0.1) {
  if (!ensureCtx()) return;
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  source.connect(gain);
  gain.connect(masterGain);
  source.start();
}

export function playCorrect() {
  playTone(523, 0.12, 'sine', 0.15, 0);
  playTone(659, 0.12, 'sine', 0.15, 0.08);
  playTone(784, 0.15, 'sine', 0.12, 0.16);
}

export function playWrong() {
  playTone(200, 0.25, 'sawtooth', 0.08);
  playTone(150, 0.3, 'sawtooth', 0.06, 0.05);
}

export function playSpellPowerful() {
  playTone(440, 0.1, 'sine', 0.12, 0);
  playTone(554, 0.1, 'sine', 0.12, 0.06);
  playTone(659, 0.1, 'sine', 0.12, 0.12);
  playTone(880, 0.2, 'triangle', 0.1, 0.18);
  playNoise(0.15, 0.04);
}

export function playSpellUseless() {
  playTone(440, 0.15, 'square', 0.06, 0);
  playTone(370, 0.15, 'square', 0.06, 0.1);
  playTone(330, 0.2, 'square', 0.05, 0.2);
}

export function playMonsterDeath() {
  playTone(600, 0.08, 'sine', 0.1);
  playTone(800, 0.06, 'sine', 0.08, 0.04);
  playNoise(0.08, 0.05);
}

export function playDamage() {
  playTone(100, 0.3, 'sawtooth', 0.12);
  playNoise(0.15, 0.08);
}

export function playExplosion() {
  playNoise(0.4, 0.15);
  playTone(80, 0.4, 'sawtooth', 0.1);
  playTone(60, 0.5, 'sine', 0.08, 0.1);
}

export function playWaveComplete() {
  [523, 659, 784, 1047].forEach((f, i) => {
    playTone(f, 0.2, 'sine', 0.1, i * 0.1);
  });
}

export function playGameOver() {
  [440, 392, 349, 262].forEach((f, i) => {
    playTone(f, 0.35, 'sine', 0.1, i * 0.25);
  });
}

export function playUIClick() {
  playTone(800, 0.05, 'sine', 0.08);
}

export function playHint() {
  playTone(1047, 0.08, 'sine', 0.06);
  playTone(1319, 0.1, 'sine', 0.05, 0.06);
}

export function playTimerWarning() {
  playTone(880, 0.06, 'square', 0.05);
}

export function toggleSfx() {
  sfxEnabled = !sfxEnabled;
  return sfxEnabled;
}

export function isSfxEnabled() {
  return sfxEnabled;
}
