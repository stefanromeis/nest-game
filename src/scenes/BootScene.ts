import Phaser from 'phaser';
import { initLang } from '../i18n/i18n';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    initLang(typeof navigator === 'undefined' ? undefined : navigator.language);
    this.scene.launch('rotate');
    this.scene.start('title');
  }
}
