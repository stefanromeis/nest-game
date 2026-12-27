import '@fontsource/baloo-2/600.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { ChooseScene } from './scenes/ChooseScene';
import { GatherScene } from './scenes/GatherScene';
import { RotateOverlay } from './scenes/RotateOverlay';
import { TitleScene } from './scenes/TitleScene';

async function start(): Promise<void> {
  // Text is drawn to canvas, so the font must be loaded first. Never block for long.
  const fonts = ['600 32px "Baloo 2"', '700 32px "Baloo 2"', '800 32px "Baloo 2"'].map((f) => document.fonts.load(f));
  await Promise.race([Promise.all(fonts), new Promise((r) => setTimeout(r, 2500))]).catch(() => undefined);

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#CFE8F5',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    scene: [BootScene, TitleScene, ChooseScene, GatherScene, RotateOverlay],
  });
}

void start();
