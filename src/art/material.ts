import Phaser from 'phaser';
import type { MaterialId } from '../data/types';

type Painter = (g: Phaser.GameObjects.Graphics) => void;

const leafShape = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, angle: number, colour: number) => {
  const a = Phaser.Math.DegToRad(angle);
  const pts: Phaser.Math.Vector2[] = [];
  for (let t = 0; t <= Math.PI * 2 + 0.01; t += Math.PI / 8) {
    const lx = (Math.cos(t) * w) / 2;
    const ly = ((Math.sin(t) * h) / 2) * (Math.cos(t) > 0 ? 0.6 : 1);
    pts.push(new Phaser.Math.Vector2(x + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)));
  }
  g.fillStyle(colour);
  g.fillPoints(pts, true);
};

const strips = (g: Phaser.GameObjects.Graphics, colours: number[], width: number) => {
  colours.forEach((col, i) => {
    g.lineStyle(width, col);
    g.beginPath();
    g.moveTo(-20 + i * 6, 16);
    g.lineTo(-8 + i * 6, -4);
    g.lineTo(-14 + i * 8, -18);
    g.strokePath();
  });
};

const PAINTERS: Record<MaterialId, Painter> = {
  leaves_twigs: (g) => {
    g.lineStyle(4, 0x6b4a2c);
    g.lineBetween(-22, 10, 22, -6);
    leafShape(g, -6, -2, 26, 14, -20, 0xc98f4a);
    leafShape(g, 10, 6, 22, 12, 30, 0xa8743f);
  },
  moss_grass: (g) => {
    g.lineStyle(3, 0x5e9a3e);
    for (let i = -3; i <= 3; i++) g.lineBetween(i * 5, 4, i * 6, -16 - Math.abs(i) * -2);
    g.fillStyle(0x5e8f38);
    g.fillEllipse(0, 8, 46, 20);
    g.fillStyle(0x77a845);
    g.fillCircle(-10, 4, 8);
    g.fillCircle(8, 3, 9);
  },
  hair_roots: (g) => {
    for (const [col, dy] of [[0xc9b38f, -8], [0x9a8a7a, 0], [0xb8a07a, 8]] as const) {
      g.lineStyle(3, col);
      g.beginPath();
      g.moveTo(-22, dy);
      for (let x = -22; x <= 22; x += 4) g.lineTo(x, dy + Math.sin(x / 4) * 4);
      g.strokePath();
    }
  },
  green_grass: (g) => strips(g, [0x6fae3f, 0x8fcf5a, 0x7fbf4d], 4),
  palm_strips: (g) => strips(g, [0xd9c27a, 0xc7ac5e, 0xe3d08f], 7),
  seed_heads_feathers: (g) => {
    g.lineStyle(3, 0xa89a5a);
    g.lineBetween(0, 20, 0, -4);
    g.fillStyle(0xfff6e0);
    for (let k = 0; k < 6; k++) g.fillCircle(Math.cos(k) * 9, -10 + Math.sin(k) * 9, 7);
    g.fillStyle(0xe9d9b2);
    g.fillCircle(0, -10, 4);
  },
  mud_pellets: (g) => {
    for (const [x, y, col] of [[-10, 6, 0x7a5338], [10, 6, 0x8a6142], [0, -8, 0x6d4a31]] as const) {
      g.fillStyle(col);
      g.fillCircle(x, y, 11);
      g.fillStyle(0x9a7152);
      g.fillCircle(x - 3, y - 3, 3);
    }
  },
  straw_stems: (g) => {
    for (let i = 0; i < 5; i++) {
      g.lineStyle(3, i % 2 ? 0xe8c95a : 0xd4b043);
      g.lineBetween(-20 + i * 3, 14 - i * 2, 20 - i * 2, -14 + i * 3);
    }
  },
  feathers: (g) => {
    leafShape(g, 0, 0, 44, 16, -35, 0xffffff);
    g.lineStyle(2, 0xd8d0c4);
    g.lineBetween(-20, 14, 18, -12);
  },
  pine_cone: (g) => {
    g.fillStyle(0x8a5a32);
    g.fillEllipse(0, 0, 30, 42);
    g.fillStyle(0xa9713f);
    for (let r = -14; r <= 14; r += 7) for (let c = -8; c <= 8; c += 8) g.fillTriangle(c - 4, r, c + 4, r, c, r + 6);
  },
  plastic_bag: (g) => {
    g.fillStyle(0xeef4f7, 0.9);
    g.fillRoundedRect(-18, -10, 36, 32, 8);
    g.lineStyle(3, 0xc6d6de);
    g.strokeRoundedRect(-18, -10, 36, 32, 8);
    g.beginPath();
    g.arc(-8, -10, 7, Math.PI, 0);
    g.strokePath();
    g.beginPath();
    g.arc(8, -10, 7, Math.PI, 0);
    g.strokePath();
  },
  stone: (g) => {
    g.fillStyle(0x9aa0a6);
    g.fillEllipse(0, 4, 44, 32);
    g.fillStyle(0xb7bcc1);
    g.fillEllipse(-6, -2, 18, 10);
  },
  thorny_twig: (g) => {
    g.lineStyle(5, 0x6b4a2c);
    g.lineBetween(-22, 10, 22, -10);
    g.fillStyle(0x6b4a2c);
    for (const t of [-12, 0, 12]) {
      const x = t;
      const y = -t * 0.45;
      g.fillTriangle(x - 3, y - 2, x + 3, y - 2, x, y - 10);
      g.fillTriangle(x - 3, y + 2, x + 3, y + 2, x + 2, y + 10);
    }
  },
  big_leaf: (g) => {
    leafShape(g, 0, 0, 56, 30, -25, 0x5fa34a);
    g.lineStyle(2, 0x3f7a30);
    g.lineBetween(-24, 12, 24, -10);
  },
};

/** A material item, about 50 px across. */
export function drawMaterial(scene: Phaser.Scene, id: MaterialId, x: number, y: number, scale = 1): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  PAINTERS[id](g);
  return scene.add.container(x, y, [g]).setScale(scale).setSize(56, 56);
}
