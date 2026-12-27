import Phaser from 'phaser';
import type { BirdId } from '../data/types';

const PIECES = 10;

/** Stable pseudo-random numbers so redraws don't jitter. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

interface Ellipse { x: number; y: number; rx: number; ry: number }

interface NestDesign {
  site(g: Phaser.GameObjects.Graphics): void;
  /** Draws piece i (0..PIECES-1) of layer L. */
  piece(g: Phaser.GameObjects.Graphics, layer: number, i: number, rnd: () => number): void;
  /** Called between layers, e.g. to draw the cup hollow once walls exist. */
  between?(g: Phaser.GameObjects.Graphics, layerDone: number): void;
  zones: readonly [Ellipse, Ellipse, Ellipse];
}

const onEllipse = (e: Ellipse, deg: number) => {
  const a = Phaser.Math.DegToRad(deg);
  return { x: e.x + Math.cos(a) * e.rx, y: e.y + Math.sin(a) * e.ry };
};

const leaf = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, angle: number, colour: number) => {
  const a = Phaser.Math.DegToRad(angle);
  const pts: Phaser.Math.Vector2[] = [];
  for (let t = 0; t <= Math.PI * 2; t += Math.PI / 8) {
    const lx = (Math.cos(t) * w) / 2;
    const ly = (Math.sin(t) * h) / 2 * (Math.cos(t) > 0 ? 0.7 : 1);
    pts.push(new Phaser.Math.Vector2(x + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)));
  }
  g.fillStyle(colour);
  g.fillPoints(pts, true);
};

const feather = (g: Phaser.GameObjects.Graphics, x: number, y: number, angle: number) => {
  // a soft, round, fluffy feather
  const a = Phaser.Math.DegToRad(angle);
  g.fillStyle(0xffffff);
  for (let k = -1; k <= 1; k++) g.fillCircle(x + Math.cos(a) * k * 9, y + Math.sin(a) * k * 9, 9 - Math.abs(k) * 2);
  g.lineStyle(1.5, 0xe2d9cc);
  g.lineBetween(x - Math.cos(a) * 14, y - Math.sin(a) * 14, x + Math.cos(a) * 12, y + Math.sin(a) * 12);
};

const ROBIN: NestDesign = {
  zones: [
    { x: 0, y: 22, rx: 86, ry: 34 },
    { x: 0, y: 4, rx: 86, ry: 30 },
    { x: 0, y: 0, rx: 56, ry: 18 },
  ],
  site(g) {
    // Robins nest low down in a sheltered nook: here a hollow in an old ivy-covered stump.
    const bark = 0x7a5638;
    g.fillStyle(bark);
    g.fillRoundedRect(-150, -30, 300, 230, 40);
    // broken, uneven top rim of the stump
    g.fillTriangle(-150, -10, -110, -70, -60, -20);
    g.fillTriangle(60, -20, 115, -62, 150, -10);
    // bark grooves
    g.lineStyle(4, 0x664629);
    for (const x of [-110, -60, 60, 110]) g.lineBetween(x, 60, x + (x > 0 ? 6 : -6), 190);
    // the sheltered hollow the nest sits in
    g.fillStyle(0x4a3220);
    g.fillEllipse(0, 18, 230, 96);
    // ivy climbing over the stump and framing the nook
    const ivy = (x: number, y: number, a: number) => leaf(g, x, y, 30, 24, a, 0x4f8f3a);
    const ivyLight = (x: number, y: number, a: number) => leaf(g, x, y, 24, 18, a, 0x6fae4a);
    for (const [x, y, a] of [[-140, -40, -40], [-150, 10, 200], [-128, 60, 160], [-140, 120, 200], [-100, 160, 120],
      [140, -36, 220], [150, 20, -20], [130, 80, 20], [145, 140, -30], [104, 176, 60]] as const) ivy(x, y, a);
    for (const [x, y, a] of [[-118, -56, -70], [-120, 100, 150], [122, -50, 250], [118, 110, 30], [-80, 190, 90], [70, 194, 80]] as const) {
      ivyLight(x, y, a);
    }
  },
  piece(g, layer, i, rnd) {
    if (layer === 0) {
      const p = onEllipse({ x: 0, y: 20, rx: 70, ry: 26 }, 180 - (i / (PIECES - 1)) * 180 + 180);
      leaf(g, p.x, p.y, 30, 14, rnd() * 180, i % 2 ? 0xa8743f : 0xc98f4a);
      g.lineStyle(3, 0x6b4a2c);
      g.lineBetween(p.x - 16, p.y + 2, p.x + 14, p.y - 4 + rnd() * 6);
    } else if (layer === 1) {
      const p = onEllipse({ x: 0, y: 4, rx: 70, ry: 22 }, (i / PIECES) * 360 + 10);
      g.fillStyle(i % 2 ? 0x5e8f38 : 0x77a845);
      g.fillCircle(p.x, p.y, 13);
      g.fillStyle(0x8fbe58);
      g.fillCircle(p.x - 3, p.y - 4, 5);
    } else {
      const p = onEllipse({ x: 0, y: 0, rx: 36, ry: 8 }, (i / PIECES) * 360);
      g.fillStyle(i % 2 ? 0xf3e6d0 : 0xe7d7bd);
      g.fillCircle(p.x, p.y, 9);
      g.lineStyle(1.5, 0xc9b38f);
      g.beginPath();
      g.arc(p.x, p.y, 5, 0, Math.PI);
      g.strokePath();
    }
  },
  between(g, layerDone) {
    if (layerDone === 1) {
      g.fillStyle(0x5a3d26);
      g.fillEllipse(0, 0, 100, 24);
    }
  },
};

const WEAVER: NestDesign = {
  zones: [
    { x: 0, y: -72, rx: 44, ry: 44 },
    { x: 4, y: 0, rx: 62, ry: 92 },
    { x: 10, y: 40, rx: 50, ry: 54 },
  ],
  site(g) {
    g.lineStyle(14, 0x6b4e2e);
    g.lineBetween(-170, -120, -10, -112);
    g.lineStyle(6, 0x6b4e2e);
    g.lineBetween(-10, -112, 30, -118);
    for (const x of [-140, -90]) leaf(g, x, -132, 30, 14, -20, 0x8fae4a);
  },
  piece(g, layer, i, rnd) {
    if (layer === 0) {
      if (i < 2) {
        g.lineStyle(5, 0x7fbf4d);
        g.lineBetween(-8 + i * 12, -112, -4 + i * 10, -96);
        return;
      }
      const a0 = ((i - 2) / (PIECES - 2)) * Math.PI * 2;
      g.lineStyle(6, i % 2 ? 0x6fae3f : 0x8fcf5a);
      g.beginPath();
      g.arc(0, -66, 28, a0, a0 + Math.PI / 3.2);
      g.strokePath();
    } else if (layer === 1) {
      if (i < 7) {
        // the woven chamber grows wedge by wedge around the ring
        const a0 = Phaser.Math.DegToRad(-90 + (i / 7) * 360);
        const a1 = Phaser.Math.DegToRad(-90 + ((i + 1) / 7) * 360);
        g.fillStyle(i % 2 ? 0xd9c27a : 0xcfb56a);
        g.slice(4, -26, 52, a0, a1 + 0.02, false);
        g.fillPath();
        g.lineStyle(3, 0xb39548);
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.arc(4, -26, 16 + k * 13, a0 + 0.1, a1 - 0.05);
          g.strokePath();
        }
        const mid = (a0 + a1) / 2;
        g.lineStyle(2, 0xe8d79a);
        g.lineBetween(4 + Math.cos(mid) * 12, -26 + Math.sin(mid) * 12, 4 + Math.cos(mid) * 50, -26 + Math.sin(mid) * 50);
      } else {
        const k = i - 7;
        g.fillStyle(k % 2 ? 0xd9c27a : 0xcfb56a);
        g.fillRoundedRect(2 + k * 3, 16 + k * 22, 28, 28, 10);
        g.lineStyle(3, 0xb39548);
        g.lineBetween(4 + k * 3, 24 + k * 22, 28 + k * 3, 36 + k * 22);
        g.lineBetween(4 + k * 3, 36 + k * 22, 28 + k * 3, 24 + k * 22);
      }
    } else {
      const spots = [[10, 86], [24, 84], [16, 92], [-30, -10], [36, -26], [-20, 18], [30, 12], [2, -46], [18, 80], [-38, -34]] as const;
      const s = spots[i]!;
      g.fillStyle(0xfff6e0);
      for (let k = 0; k < 4; k++) g.fillCircle(s[0] + Math.cos(k * 1.6) * 4, s[1] + Math.sin(k * 1.6) * 4, 4 + rnd() * 2);
      g.fillStyle(0xe9d9b2);
      g.fillCircle(s[0], s[1], 2.5);
    }
  },
  between(g, layerDone) {
    if (layerDone === 2) {
      g.fillStyle(0x5c4a2a);
      g.fillEllipse(17, 88, 18, 8);
    }
  },
};

const SWALLOW: NestDesign = {
  zones: [
    { x: 0, y: -40, rx: 72, ry: 50 },
    { x: 0, y: -66, rx: 70, ry: 34 },
    { x: 0, y: -98, rx: 76, ry: 26 },
  ],
  site(g) {
    g.fillStyle(0xc98b6b);
    g.fillRect(-170, -150, 340, 290);
    g.lineStyle(2, 0xb07657);
    for (let x = -170; x <= 170; x += 48) g.lineBetween(x, -126, x, 140);
    g.fillStyle(0x8e4f38);
    g.fillRect(-190, -150, 380, 34);
    g.fillStyle(0x6b3a28);
    g.fillRect(-190, -120, 380, 6);
  },
  piece(g, layer, i, rnd) {
    const mud = (x: number, y: number) => {
      g.fillStyle([0x7a5338, 0x8a6142, 0x6d4a31][i % 3]!);
      g.fillCircle(x, y, 11);
      g.fillStyle(0x9a7152);
      g.fillCircle(x - 3, y - 3, 3);
    };
    if (layer === 0) {
      const p = onEllipse({ x: 0, y: -96, rx: 62, ry: 58 }, 15 + (i / (PIECES - 1)) * 150);
      mud(p.x, p.y);
    } else if (layer === 1) {
      const p = onEllipse({ x: 0, y: -96, rx: 46, ry: 36 }, 10 + (i / (PIECES - 1)) * 160);
      mud(p.x, p.y);
      g.lineStyle(3, 0xe8c95a);
      g.lineBetween(p.x - 12, p.y - 6 + rnd() * 4, p.x + 12, p.y + 2 - rnd() * 4);
    } else {
      // feathers tucked into the rim, leaning outwards
      const x = -50 + i * 11;
      feather(g, x, -102 - (i % 2) * 6, x < 0 ? -150 + rnd() * 30 : -30 - rnd() * 30);
    }
  },
};

const DESIGNS: Record<BirdId, NestDesign> = { robin: ROBIN, weaver: WEAVER, swallow: SWALLOW };

export interface NestSprite {
  container: Phaser.GameObjects.Container;
  setProgress(layerIndex: number, fill: number): void;
  highlightLayer(i: number | null): void;
  /** Centre of a layer's drop zone, in the container's local space. */
  zone(i: number): Ellipse;
}

function dashedEllipse(g: Phaser.GameObjects.Graphics, e: Ellipse, colour: number): void {
  g.lineStyle(4, colour, 0.9);
  const steps = 36;
  for (let k = 0; k < steps; k += 2) {
    const a0 = (k / steps) * Math.PI * 2;
    const a1 = ((k + 1) / steps) * Math.PI * 2;
    g.lineBetween(e.x + Math.cos(a0) * e.rx, e.y + Math.sin(a0) * e.ry, e.x + Math.cos(a1) * e.rx, e.y + Math.sin(a1) * e.ry);
  }
}

export function drawNest(scene: Phaser.Scene, id: BirdId, x: number, y: number, scale = 1): NestSprite {
  const d = DESIGNS[id];
  const site = scene.add.graphics();
  d.site(site);
  const nest = scene.add.graphics();
  const outline = scene.add.graphics();
  const c = scene.add.container(x, y, [site, nest, outline]).setScale(scale);

  let highlighted: number | null = null;
  scene.tweens.add({ targets: outline, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

  const setProgress = (layerIndex: number, fill: number) => {
    nest.clear();
    for (let L = 0; L < 3; L++) {
      const count = L < layerIndex ? PIECES : L === layerIndex ? Math.round(fill * PIECES) : 0;
      for (let i = 0; i < count; i++) d.piece(nest, L, i, seeded(31 + L * 7 + i * 13));
      if (L < layerIndex) d.between?.(nest, L + 1);
    }
  };

  const highlightLayer = (i: number | null) => {
    highlighted = i;
    outline.clear();
    if (highlighted !== null && highlighted < 3) dashedEllipse(outline, d.zones[highlighted]!, 0xffffff);
  };

  setProgress(0, 0);
  return { container: c, setProgress, highlightLayer, zone: (i) => d.zones[Math.min(2, Math.max(0, i))]! };
}
