import { describe, expect, it, vi } from 'vitest';
import { installAudioUnlock } from '../src/audio/unlock';

describe('installAudioUnlock', () => {
  it('unlocks audio on every tap, so sound recovers after an iPad interruption', () => {
    const target = new EventTarget();
    const sfx = { unlock: vi.fn() };
    installAudioUnlock(target, sfx);
    target.dispatchEvent(new Event('pointerdown'));
    target.dispatchEvent(new Event('pointerdown'));
    expect(sfx.unlock).toHaveBeenCalledTimes(2);
  });

  it('also unlocks on touchend and keydown', () => {
    const target = new EventTarget();
    const sfx = { unlock: vi.fn() };
    installAudioUnlock(target, sfx);
    target.dispatchEvent(new Event('touchend'));
    target.dispatchEvent(new Event('keydown'));
    expect(sfx.unlock).toHaveBeenCalledTimes(2);
  });
});
