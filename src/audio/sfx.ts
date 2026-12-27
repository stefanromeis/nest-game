import { safeGet, safeSet } from '../storage';
import { LOOP_INTERVAL_MS, RECIPES, type SoundKey } from './sounds';

export type { SoundKey };

const MUTE_KEY = 'nest.muted';
const DEFAULT_LOOP_MS = 3000;

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = safeGet(MUTE_KEY) === '1';
  private readonly files = new Map<SoundKey, AudioBuffer>();
  private loopKey: SoundKey | null = null;
  private loopStop: (() => void) | null = null;

  constructor(private readonly createContext: () => AudioContext = () => new AudioContext()) {}

  /** Call from a user gesture. Creates or resumes the audio context. */
  unlock(): void {
    try {
      if (!this.ctx) {
        this.ctx = this.createContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(
          () => this.restartLoop(),
          () => undefined,
        );
      }
      this.restartLoop();
    } catch {
      // No audio available: the game stays silent.
    }
  }

  private ready(): boolean {
    return !this.muted && this.ctx !== null && this.master !== null && this.ctx.state === 'running';
  }

  play(key: SoundKey): void {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const out = this.master!;
    try {
      const file = this.files.get(key);
      if (file) {
        const src = ctx.createBufferSource();
        src.buffer = file;
        src.connect(out);
        src.start();
      } else {
        RECIPES[key](ctx, out, ctx.currentTime + 0.01);
      }
    } catch {
      // A broken sound must never break the game.
    }
  }

  /** One background loop at a time; replaces the current one. */
  startLoop(key: SoundKey): void {
    this.stopLoop();
    this.loopKey = key;
    this.restartLoop();
  }

  stopLoop(): void {
    this.loopStop?.();
    this.loopStop = null;
    this.loopKey = null;
  }

  currentLoop(): SoundKey | null {
    return this.loopKey;
  }

  private restartLoop(): void {
    const key = this.loopKey;
    if (!key || this.loopStop || !this.ctx || this.ctx.state !== 'running') return;
    const file = this.files.get(key);
    if (file) {
      const src = this.ctx.createBufferSource();
      src.buffer = file;
      src.loop = true;
      src.connect(this.master!);
      src.start();
      this.loopStop = () => src.stop();
      return;
    }
    this.play(key);
    const id = setInterval(() => this.play(key), LOOP_INTERVAL_MS[key] ?? DEFAULT_LOOP_MS);
    this.loopStop = () => clearInterval(id);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    safeSet(MUTE_KEY, muted ? '1' : '0');
    if (this.master) this.master.gain.value = muted ? 0 : 1;
  }

  isMuted(): boolean {
    return this.muted;
  }

  registerFile(key: SoundKey, buffer: AudioBuffer): void {
    this.files.set(key, buffer);
  }
}

export const sfx = new Sfx();
