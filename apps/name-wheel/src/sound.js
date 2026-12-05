let ctx;
const audio = () => (ctx ??= new AudioContext());

/** Unlock audio from the tap itself, which iOS and embedded frames insist on. */
export const wake = () => { try { audio().resume(); } catch { /* no sound, no problem */ } };

function blip(freq, length, gain, type = "square", at = 0) {
  const c = audio();
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const vol = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  vol.gain.setValueAtTime(gain, t);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(vol).connect(c.destination);
  osc.start(t);
  osc.stop(t + length);
}

/** The peg clicking past the pointer. */
export const tick = () => blip(1800, 0.03, 0.05);

/** A little rising fanfare for the winner. */
export const cheer = () =>
  [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.35, 0.08, "triangle", i * 0.09));
