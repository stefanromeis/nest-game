import { safeGet, safeSet } from '../storage';
import type { BirdId } from '../data/types';
import { LOOP_INTERVAL_MS, RECIPES, type SoundKey } from './sounds';

export type { SoundKey };

const MUTE_KEY = 'nest.muted';
const DEFAULT_LOOP_MS = 3000;
/** Gaps (ms) between chirps in the synth song phrase used when no recording is registered. */
const SONG_PHRASE_MS = [0, 260, 520, 1100, 1360, 1950];

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = safeGet(MUTE_KEY) === '1';
  private readonly files = new Map<SoundKey, AudioBuffer>();
  private loopKey: SoundKey | null = null;
  private loopStop: (() => void) | null = null;
  private readonly songs = new Map<BirdId, AudioBuffer>();
  private songStop: (() => void) | null = null;
  private readonly songSources = new Map<BirdId, string>();

  constructor(private readonly createContext: () => AudioContext = () => new AudioContext()) {}

  /** Call from a user gesture. Creates or resumes the audio context. */
  unlock(): void {
    try {
      if (!this.ctx) {
        this.ctx = this.createContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        this.master.connect(this.ctx.destination);
        this.loadSongs();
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

  /** A song file to fetch and decode once audio is unlocked (decoding needs the audio context). */
  addSongSource(bird: BirdId, url: string): void {
    this.songSources.set(bird, url);
    if (this.ctx) this.loadSongs();
  }

  hasSong(bird: BirdId): boolean {
    return this.songs.has(bird);
  }

  private loadSongs(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    for (const [bird, url] of this.songSources) {
      this.songSources.delete(bird);
      fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`song ${url}: ${r.status}`);
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .then((buffer) => this.registerSong(bird, buffer))
        .catch(() => undefined); // no file: the synth phrase stays
    }
  }

  registerSong(bird: BirdId, buffer: AudioBuffer): void {
    this.songs.set(bird, buffer);
  }

  /** Plays the bird's real song if one is registered, else a short chirp phrase. Restarts on repeat taps. */
  playSong(bird: BirdId): void {
    this.stopSong();
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const file = this.songs.get(bird);
    try {
      if (file) {
        const src = ctx.createBufferSource();
        src.buffer = file;
        src.connect(this.master!);
        src.start();
        this.songStop = () => src.stop();
        return;
      }
    } catch {
      return;
    }
    const ids = SONG_PHRASE_MS.map((ms) => setTimeout(() => this.play(`chirp_${bird}`), ms));
    this.songStop = () => ids.forEach(clearTimeout);
  }

  stopSong(): void {
    try {
      this.songStop?.();
    } catch {
      // already stopped
    }
    this.songStop = null;
  }
}

export const sfx = new Sfx();
