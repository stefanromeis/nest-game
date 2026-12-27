import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawBird } from '../art/bird';
import { drawChick } from '../art/egg';
import { hearts } from '../art/fx';
import { drawNest } from '../art/nest';
import { drawLandscape } from '../art/scenery';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { makeButton } from '../ui/button';
import { addHud } from '../ui/hud';
import { goTo } from '../ui/nav';
import { textFor } from '../ui/text';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create(): void {
    drawLandscape(this, 'garden', GAME_WIDTH, GAME_HEIGHT);
    const nest = drawNest(this, 'robin', 930, 420, 0.9);
    nest.setProgress(3, 0);
    drawChick(this, 'robin', 930, 392, 0.8);
    drawBird(this, 'robin', 330, 430, 2.2);
    drawBird(this, 'swallow', 560, 230, 1.1).setGliding(true);
    drawBird(this, 'weaver', 1110, 250, 1.1).setFacing(-1);

    const title = textFor(this, GAME_WIDTH / 2, 120, 'game.title', { size: 96, weight: '800', colour: '#2B4A2B' });
    title.setStroke('#ffffff', 14);
    this.tweens.add({ targets: title, y: 128, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const play = makeButton(this, GAME_WIDTH / 2, 600, 'title.play', () => {
      sfx.unlock();
      sfx.play('chirp_robin');
      hearts(this, GAME_WIDTH / 2, 560);
      this.time.delayedCall(350, () => goTo(this, 'choose'));
    }, { width: 320, height: 96, size: 48, colour: 0xe8724a });
    this.tweens.add({ targets: play, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    addHud(this);
  }
}
