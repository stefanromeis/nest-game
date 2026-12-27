import Phaser from 'phaser';
import { FONT_FAMILY } from '../config';
import { onLangChange, t, type StringKey } from '../i18n/i18n';

export interface TextStyle {
  size?: number;
  colour?: string;
  weight?: '600' | '700' | '800';
  wrap?: number;
  align?: 'left' | 'center' | 'right';
}

export function makeText(scene: Phaser.Scene, x: number, y: number, s: TextStyle = {}): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, '', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s.size ?? 32}px`,
      fontStyle: s.weight ?? '700',
      color: s.colour ?? '#1F3B4D',
      align: s.align ?? 'center',
      wordWrap: s.wrap ? { width: s.wrap, useAdvancedWrap: true } : undefined,
    })
    .setOrigin(0.5);
}

/** Shows `key` now and again on every language change, until the scene shuts down. */
export function bindText(scene: Phaser.Scene, text: Phaser.GameObjects.Text, key: StringKey): Phaser.GameObjects.Text {
  text.setText(t(key));
  const off = onLangChange(() => text.active && text.setText(t(key)));
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  text.once(Phaser.GameObjects.Events.DESTROY, off);
  return text;
}

export function textFor(scene: Phaser.Scene, x: number, y: number, key: StringKey, s: TextStyle = {}): Phaser.GameObjects.Text {
  return bindText(scene, makeText(scene, x, y, s), key);
}
