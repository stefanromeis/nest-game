import Phaser from 'phaser';
import { cloud } from '../art/scenery';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { CREDITS } from '../data/credits';
import { makeButton } from '../ui/button';
import { addHud } from '../ui/hud';
import { goTo } from '../ui/nav';
import { makeText, textFor } from '../ui/text';

const LIST_TOP = 170;
const LIST_BOTTOM = 590;
const ROW_H = 74;

export class AboutScene extends Phaser.Scene {
  constructor() {
    super('about');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#CFE8F5');
    cloud(this, 160, 90, 1);
    cloud(this, 1100, 640, 1.2);
    textFor(this, GAME_WIDTH / 2, 95, 'about.title', { size: 56, weight: '800' });

    const list = this.add.container(0, LIST_TOP);
    CREDITS.forEach((c, i) => {
      const y = i * ROW_H;
      list.add(makeText(this, GAME_WIDTH / 2, y, { size: 28, weight: '800' }).setText(`${c.what} · ${c.author}`).setOrigin(0.5, 0));
      list.add(makeText(this, GAME_WIDTH / 2, y + 34, { size: 20, weight: '600', colour: '#4F6B7D' }).setText(`${c.licence} · ${c.url}`).setOrigin(0.5, 0));
    });

    // Scroll by dragging when the list is longer than its window.
    const height = CREDITS.length * ROW_H;
    const room = LIST_BOTTOM - LIST_TOP;
    const mask = this.make.graphics({}).fillRect(0, LIST_TOP, GAME_WIDTH, room);
    list.setMask(mask.createGeometryMask());
    if (height > room) {
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        if (!p.isDown) return;
        list.y = Phaser.Math.Clamp(list.y + (p.y - p.prevPosition.y), LIST_BOTTOM - height, LIST_TOP);
      });
    }

    makeButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 70, 'about.back', () => goTo(this, 'choose'));
    addHud(this);
  }
}
