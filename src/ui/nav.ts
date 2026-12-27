import Phaser from 'phaser';

const leaving = new WeakSet<Phaser.Scene>();

/**
 * Leaves `from` for scene `key` once: a double tap (or two buttons tapped quickly)
 * cannot start the next scene twice. Optionally fades to white first.
 */
export function goTo(from: Phaser.Scene, key: string, data?: object, fadeMs = 0): void {
  if (leaving.has(from)) return;
  leaving.add(from);
  from.events.once(Phaser.Scenes.Events.SHUTDOWN, () => leaving.delete(from));
  if (fadeMs <= 0) {
    from.scene.start(key, data);
    return;
  }
  from.cameras.main.fadeOut(fadeMs, 255, 255, 255);
  from.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => from.scene.start(key, data));
}

export function isLeaving(scene: Phaser.Scene): boolean {
  return leaving.has(scene);
}
