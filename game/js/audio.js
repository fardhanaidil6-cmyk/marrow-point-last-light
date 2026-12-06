// audio.js — every sound is synthesised with WebAudio: a gull's cry, the
// lamp's click, the chime of the lit lamp, and a low wash of waves. No
// sound files, nothing fetched. Audio starts only after a first gesture.

let audioCtx = null;
let masterGain = null;
let wavesStarted = false;

export function ensureAudio(state) {
  if (audioCtx !== null) return;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctor();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = state.muted ? 0 : 0.5;
    masterGain.connect(audioCtx.destination);
    state.audioReady = true;
  } catch (err) {
    audioCtx = null;
  }
}

export function setMuted(state, muted) {
  state.muted = muted;
  if (masterGain !== null) masterGain.gain.value = muted ? 0 : 0.5;
}

function tone(freqStart, freqEnd, duration, type, volume, when = 0) {
  if (audioCtx === null || masterGain === null) return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + duration);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playGull() {
  // Two descending cries, like a gull over the cliff.
  tone(2300, 1500, 0.22, 'sine', 0.16);
  tone(2600, 1700, 0.18, 'sine', 0.12, 0.26);
}

export function playClick() {
  tone(1400, 900, 0.07, 'square', 0.08);
}

export function playChime() {
  tone(880, 880, 0.5, 'sine', 0.14);
  tone(1318, 1318, 0.6, 'sine', 0.1, 0.12);
  tone(1760, 1760, 0.7, 'sine', 0.07, 0.24);
}

export function startWaves() {
  if (audioCtx === null || masterGain === null || wavesStarted) return;
  wavesStarted = true;
  try {
    const len = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.05;
    // Slow swell, like surf breathing on the rocks.
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start();
    lfo.start();
  } catch (err) {
    wavesStarted = false;
  }
}
