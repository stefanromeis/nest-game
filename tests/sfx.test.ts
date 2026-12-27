import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RECIPES, SOUND_KEYS } from '../src/audio/sounds';
import { Sfx } from '../src/audio/sfx';
import { safeGet } from '../src/storage';
import { fakeAudio } from './fakeAudio';
import { memoryStorage, setStorage } from './helpers';

beforeEach(() => setStorage(memoryStorage()));
afterEach(() => {
  setStorage(undefined);
  vi.useRealTimers();
});

describe('sound recipes', () => {
  it('every SoundKey has a recipe that schedules something', () => {
    expect(SOUND_KEYS.length).toBe(19);
    for (const k of SOUND_KEYS) {
      const f = fakeAudio();
      RECIPES[k](f.ctx, f.ctx.destination, 0);
      expect(f.started, k).toBeGreaterThan(0);
    }
  });
});

describe('Sfx', () => {
  it('play before unlock does nothing and does not throw', () => {
    const factory = vi.fn(() => fakeAudio().ctx);
    const s = new Sfx(factory);
    expect(() => s.play('pop')).not.toThrow();
    expect(factory).not.toHaveBeenCalled();
  });

  it('is silent while the context stays suspended', () => {
    const f = fakeAudio('suspended');
    f.ctx.resume = () => Promise.reject(new Error('not allowed'));
    const s = new Sfx(() => f.ctx);
    s.unlock();
    const before = f.created.length;
    expect(() => s.play('pop')).not.toThrow();
    expect(f.created.length).toBe(before);
  });

  it('resumes a suspended context on unlock', () => {
    const f = fakeAudio('suspended');
    const s = new Sfx(() => f.ctx);
    s.unlock();
    expect(f.resumeCalls).toBe(1);
  });

  it('after unlock, play schedules sound', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    s.play('pop');
    expect(f.started).toBeGreaterThan(0);
  });

  it('mute persists and silences', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    s.setMuted(true);
    expect(safeGet('nest.muted')).toBe('1');
    expect(s.isMuted()).toBe(true);
    const before = f.started;
    s.play('pop');
    expect(f.started).toBe(before);
    expect(new Sfx(() => fakeAudio().ctx).isMuted()).toBe(true);
  });

  it('uses a registered file instead of the recipe', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    s.registerFile('pop', {} as AudioBuffer);
    f.created.length = 0;
    s.play('pop');
    expect(f.created).toContain('source');
    expect(f.created).not.toContain('osc');
  });

  it('startLoop replaces the running loop and stopLoop ends it', () => {
    vi.useFakeTimers();
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    s.startLoop('amb_garden');
    s.startLoop('amb_barn');
    expect(s.currentLoop()).toBe('amb_barn');
    s.stopLoop();
    expect(s.currentLoop()).toBeNull();
    const before = f.started;
    vi.advanceTimersByTime(20000);
    expect(f.started).toBe(before);
  });

  it('a loop requested before unlock starts after unlock', () => {
    vi.useFakeTimers();
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.startLoop('amb_savanna');
    expect(f.started).toBe(0);
    s.unlock();
    vi.advanceTimersByTime(10000);
    expect(f.started).toBeGreaterThan(0);
  });
});

describe('Sfx.playSong', () => {
  it('plays a registered song file for that bird', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    s.registerSong('robin', {} as AudioBuffer);
    f.created.length = 0;
    s.playSong('robin');
    expect(f.created).toEqual(['source']);
  });

  it('falls back to a synth chirp phrase when no file is registered', () => {
    vi.useFakeTimers();
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    f.created.length = 0;
    s.playSong('weaver');
    vi.advanceTimersByTime(3000);
    expect(f.created).not.toContain('source');
    expect(f.created).toContain('osc');
  });

  it('is silent and does not throw before unlock or when muted', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    expect(() => s.playSong('swallow')).not.toThrow();
    s.unlock();
    s.setMuted(true);
    const before = f.started;
    s.playSong('swallow');
    expect(f.started).toBe(before);
  });
});

describe('Sfx song files', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads a song source after unlock and then plays the file', async () => {
    const fetchMock = vi.fn(() => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }));
    vi.stubGlobal('fetch', fetchMock);
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.addSongSource('robin', 'audio/robin-song.m4a');
    expect(fetchMock).not.toHaveBeenCalled();
    s.unlock();
    await vi.waitFor(() => expect(s.hasSong('robin')).toBe(true));
    expect(fetchMock).toHaveBeenCalledWith('audio/robin-song.m4a');
    f.created.length = 0;
    s.playSong('robin');
    expect(f.created).toEqual(['source']);
  });

  it('keeps the synth phrase when a song file fails to load', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.addSongSource('swallow', 'audio/swallow-song.m4a');
    s.unlock();
    await new Promise((r) => setTimeout(r, 0));
    expect(s.hasSong('swallow')).toBe(false);
    expect(() => s.playSong('swallow')).not.toThrow();
  });
});

describe('Sfx after an interruption', () => {
  it('resumes a context that was suspended after running, on the next unlock', () => {
    const f = fakeAudio();
    const s = new Sfx(() => f.ctx);
    s.unlock();
    f.state = 'suspended'; // iOS: screen lock, call, tab in background
    s.play('pop');
    const before = f.resumeCalls;
    s.unlock();
    expect(f.resumeCalls).toBe(before + 1);
  });
});
