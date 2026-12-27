import '@fontsource/baloo-2/600.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { ChooseScene } from './scenes/ChooseScene';
import { sfx } from './audio/sfx';
import { installAudioUnlock } from './audio/unlock';
import { bindDocumentLang } from './i18n/document';
import { initLang } from './i18n/i18n';
import { GatherScene } from './scenes/GatherScene';
import { BuildScene } from './scenes/BuildScene';
import { HatchScene } from './scenes/HatchScene';
import { AboutScene } from './scenes/AboutScene';
import { RotateOverlay } from './scenes/RotateOverlay';
import { TitleScene } from './scenes/TitleScene';

async function start(): Promise<void> {
  // Text is drawn to canvas, so the font must be loaded first. Never block for long.
  const fonts = ['600 32px "Baloo 2"', '700 32px "Baloo 2"', '800 32px "Baloo 2"'].map((f) => document.fonts.load(f));
  await Promise.race([Promise.all(fonts), new Promise((r) => setTimeout(r, 2500))]).catch(() => undefined);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#CFE8F5',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    audio: { noAudio: true }, // all sound goes through our own Sfx
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    scene: [BootScene, TitleScene, ChooseScene, GatherScene, BuildScene, HatchScene, AboutScene, RotateOverlay],
  });
  installAudioUnlock(window, sfx);
  initLang(navigator.language); // before the title binds; BootScene's call is then a no-op
  bindDocumentLang(document);
  // Dev-only handle for browser checks; stripped from production builds.
  if (import.meta.env.DEV) (window as unknown as { __nestGame: Phaser.Game }).__nestGame = game;
}

void start();
