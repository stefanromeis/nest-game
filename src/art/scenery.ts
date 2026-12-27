import Phaser from 'phaser';
import type { RegionId } from '../data/types';
import { REGION_PALETTE } from './palette';

export function cloud(scene: Phaser.Scene, x: number, y: number, scale = 1): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y }).setScale(scale);
  g.fillStyle(0xffffff, 0.95);
  g.fillEllipse(0, 0, 120, 40);
  g.fillEllipse(-30, -14, 60, 40);
  g.fillEllipse(24, -18, 70, 46);
  return g;
}

/** Sky, clouds and rolling hills across `width`. Returns the ground line y. */
export function drawLandscape(scene: Phaser.Scene, region: RegionId, width: number, height: number): number {
  const p = REGION_PALETTE[region];
  const g = scene.add.graphics();
  g.fillStyle(p.sky);
  g.fillRect(0, 0, width, height);
  for (let x = 120; x < width; x += 460) cloud(scene, x + ((x * 7) % 90), 80 + ((x * 13) % 70), 0.8 + ((x % 3) * 0.15));
  const groundY = height - 90;
  const hills = (colour: number, baseY: number, amp: number, period: number) => {
    g.fillStyle(colour);
    const pts: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(0, height)];
    for (let x = 0; x <= width; x += 20) pts.push(new Phaser.Math.Vector2(x, baseY + Math.sin(x / period) * amp));
    pts.push(new Phaser.Math.Vector2(width, height));
    g.fillPoints(pts, true);
  };
  hills(p.far, groundY - 110, 28, 160);
  hills(p.near, groundY - 30, 16, 110);
  g.fillStyle(p.ground);
  g.fillRect(0, groundY, width, height - groundY);
  return groundY;
}
