/**
 * Calm music and small sounds, made in the browser with Web Audio, so there are no audio files to load.
 * Phones only allow sound after the first tap, so everything starts there.
 */
const KEY = 'skinmood-sound';
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const sound = $state({ on: stored() !== 'off' });

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const PENTA = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86]; // F major pentatonic, so effects always fit the music
const CHORDS = [
  [41, 53, 57, 60, 64], [45, 52, 55, 60, 64], [38, 53, 57, 60, 64], [46, 53, 57, 62, 65],
  [41, 53, 57, 60, 67], [43, 53, 58, 62, 65], [48, 52, 55, 62, 64], [48, 53, 55, 60, 62],
];
export const BAR = 7.5;

type Ctx = BaseAudioContext;

/** One soft note with a quick attack and a long fade, a little like a felt piano. */
function note(ctx: Ctx, out: AudioNode, midi: number, t: number, level: number, length = 2.4, color = 0.22): void {
  [[1, 1], [2, color], [3, color * 0.3]].forEach(([mult, part]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = hz(midi) * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level * part, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length / Math.sqrt(mult));
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + length + 0.05);
  });
}

/** A slide from one pitch to another, for bubbles, taps and swipes. */
function blip(ctx: Ctx, out: AudioNode, from: number, to: number, t: number, level: number, length: number, type: OscillatorType = 'sine'): void {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + length + 0.02);
}

/** Filtered noise: air, breath and card swishes. */
function air(ctx: Ctx, out: AudioNode, t: number, level: number, length: number, from: number, to: number): void {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise(ctx, 2);
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + length * 0.45);
  g.gain.linearRampToValueAtTime(0, t + length);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + length + 0.05);
}

const noises = new WeakMap<Ctx, AudioBuffer>();
function noise(ctx: Ctx, seconds: number): AudioBuffer {
  let b = noises.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(ctx, b);
  }
  return b;
}

/** One bar of music: a slow pad chord and a few wandering notes above it. */
export function playBar(ctx: Ctx, out: AudioNode, n: number, t: number, random = Math.random): void {
  const chord = CHORDS[n % CHORDS.length];
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.setValueAtTime(420, t);
  soft.frequency.linearRampToValueAtTime(1100, t + BAR * 0.5);
  soft.frequency.linearRampToValueAtTime(420, t + BAR * 1.35);
  soft.connect(out);
  chord.forEach((midi, i) => {
    for (const detune of [-5, 5]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i ? 'triangle' : 'sine';
      o.frequency.value = hz(midi);
      o.detune.value = detune;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(i ? 0.03 : 0.05, t + 2.6);
      g.gain.setValueAtTime(i ? 0.03 : 0.05, t + BAR - 1);
      g.gain.linearRampToValueAtTime(0, t + BAR + 2.6);
      o.connect(g).connect(soft);
      o.start(t);
      o.stop(t + BAR + 2.7);
    }
  });
  note(ctx, out, chord[1], t + 0.05, 0.05, 4);
  let at = 0.9 + random() * 0.6, i = 2 + Math.floor(random() * 5);
  while (at < BAR - 0.3) {
    note(ctx, out, PENTA[i], t + at, 0.045 + random() * 0.03, 3.4);
    if (random() < 0.25) note(ctx, out, PENTA[Math.max(0, i - 2)], t + at + 0.02, 0.03, 3);
    i = Math.min(8, Math.max(0, i + Math.floor(random() * 5) - 2));
    at += [0.94, 0.94, 1.41, 1.88][Math.floor(random() * 4)];
  }
}

const EFFECTS = {
  tap: (c: Ctx, o: AudioNode, t: number) => { blip(c, o, 620, 880, t, 0.1, 0.09); note(c, o, 81, t, 0.035, 0.5); },
  flip: (c, o, t) => { air(c, o, t, 0.12, 0.16, 900, 2600); blip(c, o, 420, 560, t + 0.02, 0.06, 0.09); },
  match: (c, o, t) => [77, 81, 84].forEach((m, i) => note(c, o, m, t + i * 0.09, 0.12, 1.4)),
  miss: (c, o, t) => { note(c, o, 62, t, 0.1, 0.7); note(c, o, 60, t + 0.12, 0.09, 0.8); },
  catch: (c, o, t, step) => note(c, o, PENTA[Math.min(PENTA.length - 1, 2 + step)], t, 0.13, 0.8, 0.35),
  bonus: (c, o, t) => [79, 84, 86, 89].forEach((m, i) => note(c, o, m, t + i * 0.06, 0.1, 1.1)),
  ouch: (c, o, t) => { blip(c, o, 300, 120, t, 0.2, 0.28, 'triangle'); },
  slide: (c, o, t) => { air(c, o, t, 0.1, 0.14, 500, 1300); blip(c, o, 260, 340, t + 0.08, 0.1, 0.07); },
  swish: (c, o, t) => air(c, o, t, 0.13, 0.45, 400, 2200),
  bubble: (c, o, t, step) => blip(c, o, 340 + (step % 5) * 70, 760 + (step % 5) * 120, t, 0.07, 0.1),
  sparkle: (c, o, t, step) => note(c, o, PENTA[4 + (step % 6)] + 12, t, 0.045, 0.6, 0.1),
  count: (c, o, t, step) => note(c, o, step ? 72 : 84, t, 0.13, step ? 0.4 : 1),
  win: (c, o, t) => [65, 69, 72, 77, 81, 84, 89].forEach((m, i) => note(c, o, m, t + i * 0.1, 0.12, 2.2)),
  inhale: (c, o, t) => air(c, o, t, 0.045, 4, 320, 900),
  exhale: (c, o, t) => air(c, o, t, 0.045, 6, 900, 260),
} satisfies Record<string, (ctx: Ctx, out: AudioNode, t: number, step: number) => void>;
export type Effect = keyof typeof EFFECTS;

/** Speakers ← limiter ← music and effects, both with some room echo. */
export function mixer(ctx: Ctx, out: AudioNode) {
  const limit = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain();
  const music = ctx.createGain(), effects = ctx.createGain();
  const b = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  room.buffer = b;
  wet.gain.value = 0.35;
  music.gain.value = 0.55;
  effects.gain.value = 0.8;
  music.connect(limit);
  effects.connect(limit);
  music.connect(room);
  effects.connect(room);
  room.connect(wet).connect(limit);
  limit.connect(out);
  return { music, effects };
}

let ctx: AudioContext | null = null;
let master: GainNode;
let bus: ReturnType<typeof mixer>;
let bar = 0, nextBar = 0;
let quiet: ReturnType<typeof setTimeout>;

function begin(): void {
  if (!sound.on || document.hidden) return;
  if (!ctx) {
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    bus = mixer(ctx, master);
    nextBar = ctx.currentTime + 0.1;
    setInterval(schedule, 1000);
  }
  clearTimeout(quiet);
  void ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
  schedule();
}
function schedule(): void {
  if (!ctx || !sound.on || ctx.state !== 'running' && bar > 0) return;
  if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.1;
  while (nextBar < ctx.currentTime + 2) {
    playBar(ctx, bus.music, bar++, nextBar);
    nextBar += BAR;
  }
}
function pause(): void {
  if (!ctx) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  clearTimeout(quiet);
  quiet = setTimeout(() => void ctx?.suspend(), 400);
}

export function play(name: Effect, step = 0): void {
  if (!sound.on || !ctx || ctx.state !== 'running') return;
  EFFECTS[name](ctx, bus.effects, ctx.currentTime + 0.005, step);
}

export function toggleSound(): void {
  sound.on = !sound.on;
  try { localStorage.setItem(KEY, sound.on ? 'on' : 'off'); } catch { /* the choice lasts for this visit */ }
  if (sound.on) begin();
  else pause();
}

/** Starts the music on the first tap and gives every button and link a soft click. */
export function startSound(): void {
  for (const type of ['pointerup', 'keydown'] as const) addEventListener(type, () => { if (!ctx || ctx.state !== 'running') begin(); }, { capture: true });
  addEventListener('click', (e) => {
    const el = (e.target as Element).closest?.('button, a[href]');
    if (el && !el.closest('[data-quiet]')) play('tap');
  }, { capture: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : ctx && begin()));
}
