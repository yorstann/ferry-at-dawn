// Synthesised Web Audio sound effects — no audio files. A bright chime for
// a find (rising with the streak), a low buzz for a wrong click, a soft
// two-note cue for a hint, and a little harbour fanfare on completion.
let ctx = null;
let muted = false;

function ensure() {
  if (muted) return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + start;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playFound(streak = 1) {
  const base = 523 * (1 + (Math.min(4, streak) - 1) * 0.12);
  tone(base, 0, 0.16, 'triangle', 0.14);
  tone(base * 1.5, 0.07, 0.2, 'triangle', 0.12);
}

export function playWrong() {
  tone(150, 0, 0.22, 'sawtooth', 0.08);
}

export function playHint() {
  tone(880, 0, 0.12, 'sine', 0.1);
  tone(1174, 0.1, 0.16, 'sine', 0.1);
}

export function playComplete() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.24, 'triangle', 0.12));
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}
