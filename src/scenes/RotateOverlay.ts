import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';

/** Shown on top of everything while the screen is in portrait. Pauses the game below. */
export class RotateOverlay extends Phaser.Scene {
  private layer!: Phaser.GameObjects.Container;
  private blocker!: Phaser.GameObjects.Rectangle;
  private paused: string[] = [];

  constructor() {
    super('rotate');
  }

  create(): void {
    const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1f3b4d, 0.92);
    this.blocker = dim;
    const g = this.add.graphics({ x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 });
    g.fillStyle(0xffffff);
    g.fillRoundedRect(-70, -110, 140, 220, 20);
    g.fillStyle(0xcfe8f5);
    g.fillRoundedRect(-58, -92, 116, 184, 10);
    g.lineStyle(10, 0xffd65c);
    g.beginPath();
    g.arc(0, 0, 170, -1.1, -0.2);
    g.strokePath();
    g.fillStyle(0xffd65c);
    g.fillTriangle(168, -18, 140, -42, 186, -54);
    this.tweens.add({ targets: g, angle: -90, duration: 1100, yoyo: true, repeat: -1, hold: 500, ease: 'Sine.easeInOut' });
    this.layer = this.add.container(0, 0, [dim, g]).setVisible(false);
    this.scene.bringToTop();

    const check = () => this.apply(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    });
    check();
  }

  private apply(portrait: boolean): void {
    if (portrait === this.layer.visible) return;
    this.layer.setVisible(portrait);
    // Only swallow taps while visible; a hidden interactive object would still block the game.
    if (portrait) this.blocker.setInteractive();
    else this.blocker.disableInteractive();
    this.scene.bringToTop();
    if (portrait) {
      this.paused = this.scene.manager
        .getScenes(true)
        .filter((s) => s !== this)
        .map((s) => s.scene.key);
      this.paused.forEach((k) => this.scene.pause(k));
    } else {
      this.paused.forEach((k) => this.scene.resume(k));
      this.paused = [];
    }
  }
}
