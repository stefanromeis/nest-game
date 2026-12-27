import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawMaterial } from '../art/material';
import type { MaterialId } from '../data/types';
import { getLang, setLang, type StringKey } from '../i18n/i18n';
import { GAME_WIDTH } from '../config';
import { CARRY_LIMIT } from '../logic/round';
import { makeIconButton } from './button';
import { textFor } from './text';

function paintFlag(g: Phaser.GameObjects.Graphics): void {
  const w = 40;
  const h = 28;
  if (getLang() === 'de') {
    [0x2b2b2b, 0xdd2b2b, 0xf5c518].forEach((c, i) => {
      g.fillStyle(c);
      g.fillRect(-w / 2, -h / 2 + (i * h) / 3, w, h / 3 + 0.5);
    });
  } else {
    g.fillStyle(0x23407a);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.lineStyle(6, 0xffffff);
    g.lineBetween(-w / 2, -h / 2, w / 2, h / 2);
    g.lineBetween(-w / 2, h / 2, w / 2, -h / 2);
    g.lineStyle(2, 0xd03a3a);
    g.lineBetween(-w / 2, -h / 2, w / 2, h / 2);
    g.lineBetween(-w / 2, h / 2, w / 2, -h / 2);
    g.fillStyle(0xffffff);
    g.fillRect(-w / 2, -5, w, 10);
    g.fillRect(-5, -h / 2, 10, h);
    g.fillStyle(0xd03a3a);
    g.fillRect(-w / 2, -3, w, 6);
    g.fillRect(-3, -h / 2, 6, h);
  }
}

function paintSpeaker(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x1f3b4d);
  g.fillRect(-16, -7, 9, 14);
  g.fillTriangle(-8, -7, 4, -16, 4, 16);
  g.fillTriangle(-8, -7, -8, 7, 4, 16);
  g.lineStyle(3.5, sfx.isMuted() ? 0xd04848 : 0x1f3b4d);
  if (sfx.isMuted()) {
    g.lineBetween(9, -8, 21, 8);
    g.lineBetween(21, -8, 9, 8);
  } else {
    g.beginPath();
    g.arc(6, 0, 9, -0.9, 0.9);
    g.strokePath();
    g.beginPath();
    g.arc(6, 0, 16, -0.9, 0.9);
    g.strokePath();
  }
}

export interface Hud {
  showCarry(items: readonly MaterialId[]): void;
  /** A speech bubble at world position (x, y) that fades away. */
  bubble(x: number, y: number, key: StringKey): void;
}

export function addHud(scene: Phaser.Scene, opts: { carry?: boolean } = {}): Hud {
  const depth = 2000;
  makeIconButton(scene, GAME_WIDTH - 60, 56, paintSpeaker, () => sfx.setMuted(!sfx.isMuted())).container.setScrollFactor(0).setDepth(depth);
  makeIconButton(scene, GAME_WIDTH - 148, 56, paintFlag, () => setLang(getLang() === 'de' ? 'en' : 'de')).container.setScrollFactor(0).setDepth(depth);

  const slots: Phaser.GameObjects.Container[] = [];
  let shown: Phaser.GameObjects.Container[] = [];
  if (opts.carry) {
    for (let i = 0; i < CARRY_LIMIT; i++) {
      const g = scene.add.graphics();
      g.fillStyle(0xffffff, 0.9);
      g.fillRoundedRect(-36, -36, 72, 72, 18);
      g.lineStyle(3, 0x8a6236, 0.5);
      g.strokeRoundedRect(-36, -36, 72, 72, 18);
      slots.push(scene.add.container(60 + i * 86, 56, [g]).setScrollFactor(0).setDepth(depth));
    }
  }

  let current: Phaser.GameObjects.Container | null = null;
  return {
    showCarry(items) {
      shown.forEach((s) => s.destroy());
      shown = items.slice(0, slots.length).map((m, i) => {
        const item = drawMaterial(scene, m, 0, 0, 0.95);
        slots[i]!.add(item);
        return item;
      });
    },
    bubble(x, y, key) {
      current?.destroy();
      const text = textFor(scene, 0, 0, key, { size: 28, colour: '#1F3B4D', weight: '700', wrap: 300 });
      const w = Math.max(120, text.width + 40);
      const h = text.height + 28;
      const g = scene.add.graphics();
      g.fillStyle(0xffffff);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
      g.fillTriangle(-14, h / 2 - 2, 14, h / 2 - 2, 0, h / 2 + 18);
      g.lineStyle(3, 0x1f3b4d, 0.12);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);
      const b = scene.add.container(x, y - h / 2 - 50, [g, text]).setDepth(1500).setScale(0.3);
      current = b;
      scene.tweens.add({ targets: b, scale: 1, duration: 180, ease: 'Back.easeOut' });
      scene.tweens.add({ targets: b, alpha: 0, delay: 1700, duration: 300, onComplete: () => b.destroy() });
    },
  };
}
