import Phaser from 'phaser';
import { drawBird } from '../art/bird';
import { drawChick, drawEgg } from '../art/egg';
import { hearts, sparkle } from '../art/fx';
import { drawMaterial } from '../art/material';
import { drawNest } from '../art/nest';
import { BIRD_ORDER } from '../data/birds';
import { MATERIAL_IDS } from '../data/types';

/** Temporary art gallery (replaced in Task 8). */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    BIRD_ORDER.forEach((id, i) => {
      const x = 220 + i * 420;
      drawNest(this, id, x - 70, 250, 0.75).setProgress(3, 0);
      const half = drawNest(this, id, x + 110, 250, 0.45);
      half.setProgress(1, 0.5);
      half.highlightLayer(1);
      drawBird(this, id, x - 120, 470, 1.3);
      const g = drawBird(this, id, x + 30, 470, 1.3);
      g.setGliding(true);
      g.setFacing(-1);
      drawChick(this, id, x + 140, 480);
    });
    drawEgg(this, 1220, 470);
    MATERIAL_IDS.forEach((m, i) => drawMaterial(this, m, 60 + i * 88, 640));
    this.time.addEvent({ delay: 1500, loop: true, callback: () => { sparkle(this, 640, 80); hearts(this, 900, 120); } });
  }
}
