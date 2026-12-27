import Phaser from 'phaser';
import type { BirdId } from '../data/types';
import { BLUSH, INK } from './palette';

interface BirdLook {
  body: number;
  belly: number;
  wing: number;
  beak: number;
  /** Extra face colour (weaver mask, swallow throat). */
  face?: number;
  forkedTail?: boolean;
}

const LOOKS: Record<BirdId, BirdLook> = {
  robin: { body: 0x8b6a4e, belly: 0xf07a3a, wing: 0x6f5139, beak: 0xe8b34a },
  weaver: { body: 0xf5cf3a, belly: 0xfbe37a, wing: 0xc9a227, beak: 0x3a3a3a, face: 0x2f2f2f },
  swallow: { body: 0x2e4373, belly: 0xf6ebdd, wing: 0x24365e, beak: 0x3a3a3a, face: 0xc8553d, forkedTail: true },
};

export interface BirdSprite {
  container: Phaser.GameObjects.Container;
  /** The inner body: squash/wiggle this one so facing (outer scale) is never disturbed. */
  body: Phaser.GameObjects.Container;
  setGliding(on: boolean): void;
  flap(): void;
  blink(): void;
  setFacing(f: 1 | -1): void;
}

/** A round, chubby, big-eyed bird facing right. Size ~70 px wide at scale 1. */
export function drawBird(scene: Phaser.Scene, id: BirdId, x: number, y: number, scale = 1): BirdSprite {
  const look = LOOKS[id];
  const c = scene.add.container(x, y);

  const tail = scene.add.graphics();
  tail.fillStyle(look.wing);
  if (look.forkedTail) {
    tail.fillTriangle(-22, -4, -56, -18, -40, 2);
    tail.fillTriangle(-22, 4, -56, 18, -40, -2);
  } else {
    tail.fillTriangle(-20, -6, -44, -16, -44, 8);
  }

  const feet = scene.add.graphics();
  feet.lineStyle(3, 0xe39b4b);
  feet.lineBetween(-6, 24, -8, 32);
  feet.lineBetween(6, 24, 6, 32);

  const body = scene.add.graphics();
  body.fillStyle(look.body);
  body.fillEllipse(0, 4, 60, 50);
  body.fillStyle(look.belly);
  body.fillEllipse(8, 12, 36, 30);

  const head = scene.add.graphics();
  head.fillStyle(look.body);
  head.fillCircle(18, -16, 20);
  if (look.face !== undefined) {
    head.fillStyle(look.face);
    if (id === 'weaver') head.fillEllipse(26, -14, 24, 20);
    else head.fillEllipse(24, -4, 20, 12);
  }
  if (id === 'robin') {
    head.fillStyle(look.belly);
    head.fillEllipse(24, -6, 22, 16);
  }
  head.fillStyle(BLUSH, 0.8);
  head.fillEllipse(30, -6, 9, 6);
  head.fillStyle(look.beak);
  head.fillTriangle(36, -18, 48, -14, 36, -10);

  const eyeWhite = scene.add.graphics();
  eyeWhite.fillStyle(0xffffff);
  eyeWhite.fillCircle(24, -20, 8);
  const pupil = scene.add.graphics({ x: 26, y: -20 });
  pupil.fillStyle(INK);
  pupil.fillCircle(0, 0, 5.5);
  pupil.fillStyle(0xffffff);
  pupil.fillCircle(2, -2, 2);

  const wing = scene.add.graphics({ x: -4, y: 0 });
  wing.fillStyle(look.wing);
  wing.fillEllipse(-6, 4, 34, 20);
  wing.fillStyle(Phaser.Display.Color.ValueToColor(look.wing).darken(15).color);
  wing.fillEllipse(-14, 8, 16, 8);

  // The inner container bobs, so the outer one can be moved freely (physics, tweens).
  const inner = scene.add.container(0, 0, [tail, feet, body, head, eyeWhite, pupil, wing]);
  c.add(inner);
  c.setScale(scale);

  let facing: 1 | -1 = 1;
  let gliding = false;
  const applyFacing = () => c.setScale(scale * facing, scale);

  scene.tweens.add({ targets: inner, y: -3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  const blink = () => {
    scene.tweens.add({ targets: pupil, scaleY: 0.1, duration: 70, yoyo: true });
  };
  scene.time.addEvent({ delay: 2600, loop: true, callback: () => Math.random() < 0.7 && blink() });

  return {
    container: c,
    body: inner,
    setGliding(on) {
      if (on === gliding) return;
      gliding = on;
      scene.tweens.killTweensOf(wing);
      scene.tweens.add({ targets: wing, angle: on ? -35 : 0, scaleX: on ? 1.35 : 1, duration: 160 });
      feet.setVisible(!on);
    },
    flap() {
      if (gliding) return;
      scene.tweens.killTweensOf(wing);
      wing.setAngle(0);
      scene.tweens.add({ targets: wing, angle: -60, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
    },
    blink,
    setFacing(f) {
      if (f === facing) return;
      facing = f;
      applyFacing();
    },
  };
}
