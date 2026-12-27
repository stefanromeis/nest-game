/**
 * Unlocks (or resumes) audio on every user gesture, not only the first.
 * iOS suspends the audio context on screen lock, calls or tab switches;
 * it may only be resumed from a gesture, so each tap gets another chance.
 */
export function installAudioUnlock(target: EventTarget, sfx: { unlock(): void }): void {
  for (const type of ['pointerdown', 'touchend', 'keydown']) {
    target.addEventListener(type, () => sfx.unlock(), { passive: true });
  }
}
