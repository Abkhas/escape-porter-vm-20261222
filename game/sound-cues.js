// sound-cues.js — WebAudio creaks, clanks and the snap. No audio files.
// SPDX-License-Identifier: MIT
let audioCtx = null;
function ac() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type, gain, slideTo) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
const cue = {
  plate() { tone(180, 0.18, 'triangle', 0.16, 90); },
  key() { tone(660, 0.07, 'square', 0.05); },
  unlock() { tone(392, 0.22, 'triangle', 0.14); setTimeout(() => tone(587, 0.3, 'triangle', 0.14), 110); },
  creakHeavy() { tone(90, 0.7, 'sawtooth', 0.05, 55); },
  creakLight() { tone(140, 0.7, 'sawtooth', 0.05, 210); },
  balanced() { tone(262, 0.5, 'sine', 0.12); },
  snap() { tone(1200, 0.12, 'square', 0.1, 200); setTimeout(() => tone(70, 0.5, 'sawtooth', 0.12, 40), 90); },
  rise() { tone(196, 1.1, 'sine', 0.12, 392); },
};
