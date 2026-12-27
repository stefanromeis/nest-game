import Phaser from 'phaser';
import { HEART, SPARKLE } from './palette';

function star(scene: Phaser.Scene, x: number, y: number, colour: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(colour);
  const pts: Phaser.Math.Vector2[] = [];
  for (let k = 0; k < 8; k++) {
    const r = k % 2 ? 4 : 10;
    const a = (k / 8) * Math.PI * 2;
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  g.fillPoints(pts, true);
  return g;
}

export function sparkle(scene: Phaser.Scene, x: number, y: number, count = 7): void {
  for (let i = 0; i < count; i++) {
    const s = star(scene, x, y, i % 2 ? SPARKLE : 0xffffff).setDepth(1000);
    const a = (i / count) * Math.PI * 2;
    scene.tweens.add({
      targets: s,
      x: x + Math.cos(a) * 46,
      y: y + Math.sin(a) * 46,
      scale: 0.2,
      alpha: 0,
      angle: 90,
      duration: 550,
      ease: 'Quad.easeOut',
      onComplete: () => s.destroy(),
    });
  }
}

export function hearts(scene: Phaser.Scene, x: number, y: number, count = 4): void {
  for (let i = 0; i < count; i++) {
    const g = scene.add.graphics({ x: x + (i - count / 2) * 22, y }).setDepth(1000);
    g.fillStyle(HEART);
    g.fillCircle(-6, 0, 7);
    g.fillCircle(6, 0, 7);
    g.fillTriangle(-13, 2, 13, 2, 0, 16);
    g.setScale(0.2);
    scene.tweens.add({
      targets: g,
      y: y - 90 - i * 10,
      scale: 1,
      alpha: { from: 1, to: 0 },
      delay: i * 120,
      duration: 1200,
      ease: 'Sine.easeOut',
      onComplete: () => g.destroy(),
    });
  }
}

/** Squash-and-stretch relative to the target's resting scale. Never stacks. */
export function squash(scene: Phaser.Scene, target: Phaser.GameObjects.Container, amount = 0.2): void {
  if (target.getData('squashing')) return;
  target.setData('squashing', true);
  const sx = target.scaleX;
  const sy = target.scaleY;
  scene.tweens.add({
    targets: target,
    scaleX: sx * (1 + amount),
    scaleY: sy * (1 - amount),
    duration: 90,
    yoyo: true,
    ease: 'Quad.easeOut',
    onComplete: () => {
      target.setData('squashing', false);
      target.setScale(sx, sy);
    },
  });
}

export function wiggle(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  if (target.getData('wiggling')) return;
  target.setData('wiggling', true);
  scene.tweens.add({
    targets: target,
    angle: { from: -10, to: 10 },
    duration: 80,
    yoyo: true,
    repeat: 2,
    onComplete: () => {
      target.setAngle(0);
      target.setData('wiggling', false);
    },
  });
}
