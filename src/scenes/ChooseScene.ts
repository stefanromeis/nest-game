import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawBird } from '../art/bird';
import { drawNest } from '../art/nest';
import { REGION_PALETTE } from '../art/palette';
import { cloud } from '../art/scenery';
import { GAME_WIDTH } from '../config';
import { BIRDS, BIRD_ORDER } from '../data/birds';
import type { BirdId } from '../data/types';
import { createRound } from '../logic/round';
import { makeButton, makeIconButton } from '../ui/button';
import { addHud } from '../ui/hud';
import { goTo } from '../ui/nav';
import { textFor } from '../ui/text';

const CARD_W = 330;
const CARD_H = 400;

export class ChooseScene extends Phaser.Scene {
  private selected: BirdId = 'robin';

  constructor() {
    super('choose');
  }

  create(data: { selected?: BirdId }): void {
    this.selected = data.selected ?? 'robin';
    this.cameras.main.setBackgroundColor('#CFE8F5');
    cloud(this, 150, 90);
    cloud(this, 1120, 120, 0.8);
    textFor(this, GAME_WIDTH / 2, 70, 'choose.title', { size: 56, weight: '800' });

    const frames: Phaser.GameObjects.Graphics[] = [];
    const cards: Phaser.GameObjects.Container[] = [];
    const paintFrame = (g: Phaser.GameObjects.Graphics, on: boolean) => {
      g.clear();
      g.lineStyle(on ? 8 : 3, on ? 0xe8724a : 0xc9b48a);
      g.strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 28);
    };

    BIRD_ORDER.forEach((id, i) => {
      const bird = BIRDS[id];
      const colours = REGION_PALETTE[bird.region];
      const bg = this.add.graphics();
      bg.fillStyle(0xfff8ec);
      bg.fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 28);
      bg.fillStyle(colours.far);
      bg.fillRoundedRect(-CARD_W / 2 + 14, -CARD_H / 2 + 14, CARD_W - 28, 210, 20);
      const nest = drawNest(this, id, 70, -100, 0.42);
      nest.setProgress(3, 0);
      const b = drawBird(this, id, -60, -40, 1.3);
      const name = textFor(this, 0, 90, `bird.${id}.name`, { size: 40, weight: '800' });
      const region = textFor(this, 0, 136, `region.${bird.region}`, { size: 28, colour: '#5E5E5E', weight: '600' });
      const frame = this.add.graphics();
      frames.push(frame);
      const card = this.add.container(260 + i * 380, 345, [bg, nest.container, b.container, name, region, frame]).setSize(CARD_W, CARD_H);
      card.setInteractive(new Phaser.Geom.Rectangle(0, 0, CARD_W, CARD_H), Phaser.Geom.Rectangle.Contains);
      card.input!.cursor = 'pointer';
      card.on('pointerup', () => {
        this.selected = id;
        sfx.play(`chirp_${id}`);
        refresh();
      });
      cards.push(card);
    });

    const refresh = () =>
      BIRD_ORDER.forEach((id, i) => {
        paintFrame(frames[i]!, id === this.selected);
        this.tweens.add({ targets: cards[i], scale: id === this.selected ? 1.04 : 0.96, duration: 160 });
      });
    refresh();

    makeButton(this, GAME_WIDTH / 2, 640, 'choose.start', () => {
      goTo(this, 'gather', { round: createRound(this.selected) });
    }, { width: 360, height: 88, size: 40, colour: 0xe8724a });

    addHud(this);
    // About / credits: a friendly round "i" in the top-left corner.
    makeIconButton(
      this,
      60,
      56,
      (g) => {
        g.fillStyle(0x1f3b4d);
        g.fillCircle(0, -13, 5);
        g.fillRoundedRect(-4.5, -4, 9, 22, 4);
      },
      () => goTo(this, 'about'),
    );
  }
}
