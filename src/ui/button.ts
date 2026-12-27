import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { squash } from '../art/fx';
import type { StringKey } from '../i18n/i18n';
import { textFor } from './text';

export interface ButtonOpts {
  width?: number;
  height?: number;
  colour?: number;
  textColour?: string;
  size?: number;
}

/** A chunky rounded button (at least 64 px tall) that plays a click. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  labelKey: StringKey,
  onTap: () => void,
  opts: ButtonOpts = {},
): Phaser.GameObjects.Container {
  const w = opts.width ?? 280;
  const h = Math.max(64, opts.height ?? 76);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.12);
  g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, h / 2);
  g.fillStyle(opts.colour ?? 0x1f3b4d);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const label = textFor(scene, 0, -2, labelKey, { size: opts.size ?? 34, colour: opts.textColour ?? '#ffffff', weight: '800' });
  const c = scene.add.container(x, y, [g, label]).setSize(w, h);
  // Container hit areas are measured from the container's top-left corner.
  c.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
  c.input!.cursor = 'pointer';
  // Only a press that started on the button counts: a finger sliding on (e.g. while gliding) does nothing.
  let pressed = false;
  c.on('pointerdown', () => (pressed = true));
  c.on('pointerout', () => (pressed = false));
  c.on('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    sfx.play('click');
    squash(scene, c, 0.08);
    onTap();
  });
  return c;
}

/** A round icon button drawn by `paint`; at least 64 px. */
export function makeIconButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  paint: (g: Phaser.GameObjects.Graphics) => void,
  onTap: () => void,
  size = 72,
): { container: Phaser.GameObjects.Container; repaint: () => void } {
  const bg = scene.add.graphics();
  bg.fillStyle(0xffffff, 0.92);
  bg.fillCircle(0, 0, size / 2);
  bg.lineStyle(3, 0x1f3b4d, 0.15);
  bg.strokeCircle(0, 0, size / 2);
  const icon = scene.add.graphics();
  const c = scene.add.container(x, y, [bg, icon]).setSize(size, size);
  c.setInteractive(new Phaser.Geom.Circle(size / 2, size / 2, size / 2), Phaser.Geom.Circle.Contains);
  c.input!.cursor = 'pointer';
  const repaint = () => {
    icon.clear();
    paint(icon);
  };
  repaint();
  let pressed = false;
  c.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e.stopPropagation();
    pressed = true;
  });
  c.on('pointerout', () => (pressed = false));
  c.on('pointerup', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e.stopPropagation();
    if (!pressed) return;
    pressed = false;
    onTap();
    sfx.play('click');
    repaint();
    squash(scene, c, 0.1);
  });
  return { container: c, repaint };
}
