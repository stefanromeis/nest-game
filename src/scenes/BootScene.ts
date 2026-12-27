import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Nest game', {
        fontFamily: FONT_FAMILY,
        fontSize: '64px',
        color: '#1F3B4D',
      })
      .setOrigin(0.5);
  }
}
