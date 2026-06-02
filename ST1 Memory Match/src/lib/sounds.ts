// Simple sound utilities using the Web Audio API (no assets needed).

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // Master gain + soft compressor to maximize loudness without clipping
    const comp = ctx!.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 12;
    comp.ratio.value = 8;
    comp.attack.value = 0.003;
    comp.release.value = 0.18;
    masterGain = ctx!.createGain();
    masterGain.gain.value = 0.95; // near max, compressor catches peaks
    comp.connect(masterGain).connect(ctx!.destination);
    // Expose entry node via masterGain proxy
    (ctx as any).__entry = comp;
  }
  if (ctx!.state === "suspended") ctx!.resume().catch(() => {});
  return ctx;
}

function entry(): AudioNode | null {
  const ac = getCtx();
  if (!ac) return null;
  return (ac as any).__entry as AudioNode;
}

function beep(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.9,
  startOffset = 0,
) {
  const ac = getCtx();
  const out = entry();
  if (!ac || !out) return;
  const t0 = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(out);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Ticking clock — call once per second. Pass `urgent` for last 10s. */
export function playTick(urgent = false) {
  beep(urgent ? 1400 : 900, 0.05, "square", urgent ? 0.95 : 0.7);
}

/** Cheerful win jingle (C-E-G-C arpeggio). */
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => beep(f, 0.35, "triangle", 0.95, i * 0.12));
}

/** Sad lose tone (descending). */
export function playLose() {
  const notes = [440, 370, 294, 220];
  notes.forEach((f, i) => beep(f, 0.45, "sawtooth", 0.85, i * 0.18));
}
