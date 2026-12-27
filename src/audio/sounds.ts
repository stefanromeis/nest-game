/**
 * Placeholder sounds, synthesized with Web Audio. Soft and rounded on purpose:
 * sine/triangle tones, short envelopes, filtered noise, nothing harsh.
 * Real recordings can replace any key via Sfx.registerFile.
 */
export type SoundKey =
  | 'chirp_robin' | 'chirp_weaver' | 'chirp_swallow'
  | 'flap' | 'glide' | 'land' | 'pop' | 'boing'
  | 'rustle' | 'squish' | 'chime'
  | 'egg_wobble' | 'egg_crack' | 'chick_peep' | 'tune' | 'click'
  | 'amb_garden' | 'amb_savanna' | 'amb_barn';

export const SOUND_KEYS: readonly SoundKey[] = [
  'chirp_robin', 'chirp_weaver', 'chirp_swallow',
  'flap', 'glide', 'land', 'pop', 'boing',
  'rustle', 'squish', 'chime',
  'egg_wobble', 'egg_crack', 'chick_peep', 'tune', 'click',
  'amb_garden', 'amb_savanna', 'amb_barn',
];

export type Recipe = (ctx: AudioContext, out: AudioNode, at: number) => void;

interface ToneOpts { type?: OscillatorType; f0: number; f1?: number; dur: number; gain?: number; attack?: number }

function tone(ctx: AudioContext, out: AudioNode, at: number, o: ToneOpts): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(o.f0, at);
  osc.frequency.exponentialRampToValueAtTime(o.f1 ?? o.f0, at + o.dur);
  const peak = o.gain ?? 0.25;
  const attack = o.attack ?? 0.01;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + o.dur);
  osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + o.dur + 0.05);
}

interface NoiseOpts { dur: number; gain?: number; filter?: BiquadFilterType; freq: number; freq1?: number; q?: number }

function noise(ctx: AudioContext, out: AudioNode, at: number, o: NoiseOpts): void {
  const length = Math.max(1, Math.floor(ctx.sampleRate * o.dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const f = ctx.createBiquadFilter();
  f.type = o.filter ?? 'bandpass';
  f.frequency.setValueAtTime(o.freq, at);
  if (o.freq1) f.frequency.exponentialRampToValueAtTime(o.freq1, at + o.dur);
  f.Q.value = o.q ?? 1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(o.gain ?? 0.2, at + Math.min(0.02, o.dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + o.dur);
  src.connect(f).connect(g).connect(out);
  src.start(at);
  src.stop(at + o.dur + 0.05);
}

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

export const RECIPES: Record<SoundKey, Recipe> = {
  chirp_robin: (c, o, t) => {
    // high, liquid trill
    for (let i = 0; i < 6; i++) {
      const hi = i % 2 === 0;
      tone(c, o, t + i * 0.06, { f0: hi ? 3600 : 4300, f1: hi ? 4300 : 3400, dur: 0.05, gain: 0.14 });
    }
  },
  chirp_weaver: (c, o, t) => {
    // busy chatter with a little buzz
    const steps = [0, 0.05, 0.12, 0.16, 0.24];
    for (const s of steps) tone(c, o, t + s, { type: 'triangle', f0: rand(1900, 2500), f1: rand(1600, 2100), dur: 0.04, gain: 0.13 });
    tone(c, o, t + 0.3, { type: 'triangle', f0: 950, f1: 1100, dur: 0.16, gain: 0.07 });
  },
  chirp_swallow: (c, o, t) => {
    // quick rising twitters
    for (let i = 0; i < 4; i++) tone(c, o, t + i * 0.085, { f0: 2600 + i * 120, f1: 3700, dur: 0.06, gain: 0.13 });
  },
  flap: (c, o, t) => noise(c, o, t, { dur: 0.09, gain: 0.18, filter: 'bandpass', freq: 900, freq1: 500, q: 0.8 }),
  glide: (c, o, t) => noise(c, o, t, { dur: 0.6, gain: 0.07, filter: 'lowpass', freq: 500, freq1: 1300 }),
  land: (c, o, t) => {
    noise(c, o, t, { dur: 0.07, gain: 0.12, filter: 'lowpass', freq: 450 });
    tone(c, o, t, { f0: 230, f1: 160, dur: 0.07, gain: 0.08 });
  },
  pop: (c, o, t) => tone(c, o, t, { f0: 520, f1: 1150, dur: 0.1, gain: 0.28 }),
  boing: (c, o, t) => {
    tone(c, o, t, { f0: 440, f1: 150, dur: 0.32, gain: 0.2 });
    tone(c, o, t + 0.12, { type: 'triangle', f0: 300, f1: 200, dur: 0.22, gain: 0.08 });
  },
  rustle: (c, o, t) => {
    noise(c, o, t, { dur: 0.18, gain: 0.12, filter: 'bandpass', freq: 3200, q: 0.7 });
    noise(c, o, t + 0.1, { dur: 0.15, gain: 0.09, filter: 'bandpass', freq: 2600, q: 0.7 });
  },
  squish: (c, o, t) => {
    noise(c, o, t, { dur: 0.18, gain: 0.14, filter: 'lowpass', freq: 600, freq1: 250 });
    tone(c, o, t, { f0: 150, f1: 85, dur: 0.16, gain: 0.12 });
  },
  chime: (c, o, t) => {
    [1046.5, 1318.5, 1568].forEach((f, i) => tone(c, o, t + i * 0.09, { f0: f, dur: 0.7, gain: 0.15 }));
  },
  egg_wobble: (c, o, t) => {
    tone(c, o, t, { type: 'triangle', f0: 300, f1: 330, dur: 0.09, gain: 0.12 });
    tone(c, o, t + 0.11, { type: 'triangle', f0: 330, f1: 300, dur: 0.09, gain: 0.12 });
  },
  egg_crack: (c, o, t) => {
    for (let i = 0; i < 3; i++) noise(c, o, t + i * 0.07, { dur: 0.05, gain: 0.16, filter: 'highpass', freq: 2400 });
  },
  chick_peep: (c, o, t) => {
    tone(c, o, t, { f0: 2400, f1: 3100, dur: 0.09, gain: 0.16 });
    tone(c, o, t + 0.16, { f0: 2600, f1: 3300, dur: 0.09, gain: 0.16 });
  },
  tune: (c, o, t) => {
    const notes = [523.3, 659.3, 784, 659.3, 1046.5];
    notes.forEach((f, i) => tone(c, o, t + i * 0.16, { type: 'triangle', f0: f, dur: i === notes.length - 1 ? 0.5 : 0.18, gain: 0.15 }));
  },
  click: (c, o, t) => tone(c, o, t, { f0: 820, f1: 600, dur: 0.05, gain: 0.14 }),
  amb_garden: (c, o, t) => {
    noise(c, o, t, { dur: 2.5, gain: 0.025, filter: 'lowpass', freq: 380 });
    const at = t + rand(0.2, 1.6);
    for (let i = 0; i < 3; i++) tone(c, o, at + i * 0.07, { f0: rand(2800, 3600), f1: rand(3000, 4200), dur: 0.05, gain: 0.035 });
  },
  amb_savanna: (c, o, t) => {
    for (let i = 0; i < 10; i++) tone(c, o, t + i * 0.09, { f0: 4400, dur: 0.035, gain: 0.025 });
    tone(c, o, t + rand(1.2, 2), { type: 'triangle', f0: rand(1500, 1900), f1: 1300, dur: 0.12, gain: 0.03 });
  },
  amb_barn: (c, o, t) => {
    for (let i = 0; i < 3; i++) tone(c, o, t + rand(0, 0.3) + i * 0.09, { f0: 2700, f1: 3500, dur: 0.05, gain: 0.03 });
    tone(c, o, t + rand(1, 2), { type: 'triangle', f0: 620, f1: 420, dur: 0.09, gain: 0.04 });
  },
};

export const LOOP_INTERVAL_MS: Partial<Record<SoundKey, number>> = {
  amb_garden: 3000,
  amb_savanna: 2600,
  amb_barn: 3400,
};
