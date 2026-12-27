import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawBird } from '../art/bird';
import { drawChick, drawEgg } from '../art/egg';
import { hearts, sparkle, squash, wiggle } from '../art/fx';
import { drawNest } from '../art/nest';
import { drawLandscape } from '../art/scenery';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { BIRDS } from '../data/birds';
import type { BirdId } from '../data/types';
import { createRound } from '../logic/round';
import { makeButton } from '../ui/button';
import { addHud } from '../ui/hud';
import { textFor } from '../ui/text';

const STAGE_X = GAME_WIDTH / 2;
const STAGE_Y = 330;
const NEST_SCALE = 1.5;
const CARD_TOP = 372;

export class HatchScene extends Phaser.Scene {
  constructor() {
    super('hatch');
  }

  create(data: { birdId: BirdId }): void {
    const id = data.birdId;
    const bird = BIRDS[id];
    drawLandscape(this, bird.region, GAME_WIDTH, GAME_HEIGHT);
    this.cameras.main.fadeIn(400, 255, 255, 255);

    const nest = drawNest(this, id, 0, 0, NEST_SCALE);
    nest.setProgress(3, 1);
    // The egg sits on the soft top layer.
    const top = nest.zone(2);
    const eggX = top.x * NEST_SCALE;
    const eggY = top.y * NEST_SCALE - 14;
    const egg = drawEgg(this, eggX, eggY, 1.2);
    const stage = this.add.container(STAGE_X, STAGE_Y, [nest.container, egg]);

    addHud(this);

    const t = (ms: number, fn: () => void) => this.time.delayedCall(ms, fn);
    t(700, () => {
      sfx.play('egg_wobble');
      wiggle(this, egg);
    });
    t(1500, () => {
      sfx.play('egg_wobble');
      wiggle(this, egg);
    });
    t(2400, () => {
      sfx.play('egg_crack');
      sparkle(this, STAGE_X + eggX, STAGE_Y + eggY);
      egg.destroy();
      const chick = drawChick(this, id, eggX, eggY + 6, 1.3);
      stage.add(chick);
      sfx.play('chick_peep');
      squash(this, chick, 0.25);
      this.time.addEvent({
        delay: 1400,
        loop: true,
        callback: () => {
          sfx.play('chick_peep');
          squash(this, chick, 0.15);
        },
      });
    });
    t(3300, () => {
      sfx.play('tune');
      hearts(this, STAGE_X, STAGE_Y - 80);
    });
    t(4300, () => {
      this.tweens.add({ targets: stage, y: 185, scale: 0.72, duration: 600, ease: 'Sine.easeInOut' });
      this.showCard(id);
    });
  }

  private showCard(id: BirdId): void {
    const card = this.add.container(0, GAME_HEIGHT);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.1);
    g.fillRoundedRect(130, CARD_TOP + 8, GAME_WIDTH - 260, 330, 36);
    g.fillStyle(0xfff8ec);
    g.fillRoundedRect(130, CARD_TOP, GAME_WIDTH - 260, 330, 36);
    card.add(g);

    const bird = drawBird(this, id, 255, CARD_TOP + 120, 1.15);
    bird.setFacing(1);
    card.add(bird.container);

    const left = 370;
    const wrap = GAME_WIDTH - 130 - left - 40;
    card.add(textFor(this, left, CARD_TOP + 22, `bird.${id}.name`, { size: 40, weight: '800', align: 'left' }).setOrigin(0, 0));
    card.add(textFor(this, left, CARD_TOP + 82, `fact.${id}.1`, { size: 26, weight: '600', align: 'left', wrap }).setOrigin(0, 0));
    card.add(textFor(this, left, CARD_TOP + 160, `fact.${id}.2`, { size: 26, weight: '600', align: 'left', wrap }).setOrigin(0, 0));

    const by = CARD_TOP + 270;
    card.add(makeButton(this, 300, by, 'card.listen', () => sfx.playSong(id), { width: 230, colour: 0x6fae4a }));
    card.add(
      makeButton(this, 640, by, 'card.again', () => this.leave('gather', { round: createRound(id) }), { width: 300, colour: 0xe2774f }),
    );
    card.add(makeButton(this, 980, by, 'card.other', () => this.leave('choose'), { width: 300 }));

    this.tweens.add({ targets: card, y: 0, duration: 650, ease: 'Back.easeOut' });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.stopSong());
  }

  private leave(key: 'gather' | 'choose', data?: object): void {
    this.cameras.main.fadeOut(300, 255, 255, 255);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start(key, data));
  }
}
