import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { SONG_FILES } from '../data/credits';
import { initLang } from '../i18n/i18n';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    initLang(typeof navigator === 'undefined' ? undefined : navigator.language);
    // Real bird songs load after the first tap; birds without one keep the synth phrase.
    for (const [bird, url] of Object.entries(SONG_FILES)) sfx.addSongSource(bird as keyof typeof SONG_FILES, url);
    this.scene.launch('rotate');
    this.scene.start('title');
  }
}
