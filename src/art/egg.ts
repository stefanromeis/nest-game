import Phaser from 'phaser';
import type { BirdId } from '../data/types';
import { BLUSH, INK } from './palette';

export function drawEgg(scene: Phaser.Scene, x: number, y: number, scale = 1): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  g.fillStyle(0xfdf6e8);
  g.fillEllipse(0, 0, 44, 56);
  g.fillStyle(0xd9c7a8);
  for (const [sx, sy, r] of [[-8, -10, 3], [6, -4, 2.5], [-2, 8, 3], [10, 10, 2], [-12, 4, 2]] as const) g.fillCircle(sx, sy, r);
  g.fillStyle(0xffffff, 0.7);
  g.fillEllipse(-8, -14, 10, 14);
  return scene.add.container(x, y, [g]).setScale(scale);
}

const CHICK_TINT: Record<BirdId, number> = { robin: 0xd9c08a, weaver: 0xf7e27a, swallow: 0xb9b2c9 };

export function drawChick(scene: Phaser.Scene, id: BirdId, x: number, y: number, scale = 1): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  g.fillStyle(CHICK_TINT[id]);
  g.fillCircle(0, 0, 30);
  for (let k = 0; k < 5; k++) g.fillCircle(-12 + k * 6, -28 - (k % 2) * 4, 5);
  g.fillStyle(0xffffff);
  g.fillCircle(-11, -6, 9);
  g.fillCircle(11, -6, 9);
  g.fillStyle(INK);
  g.fillCircle(-10, -5, 6);
  g.fillCircle(12, -5, 6);
  g.fillStyle(0xffffff);
  g.fillCircle(-8, -8, 2);
  g.fillCircle(14, -8, 2);
  g.fillStyle(BLUSH, 0.8);
  g.fillEllipse(-20, 6, 9, 6);
  g.fillEllipse(20, 6, 9, 6);
  g.fillStyle(0xf2a33a);
  g.fillTriangle(-8, 4, 8, 4, 0, 16);
  g.fillStyle(0xe0852a);
  g.fillTriangle(-6, 6, 6, 6, 0, 12);
  return scene.add.container(x, y, [g]).setScale(scale);
}
