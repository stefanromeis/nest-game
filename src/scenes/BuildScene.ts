import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawBird } from '../art/bird';
import { hearts, sparkle, wiggle } from '../art/fx';
import { drawMaterial } from '../art/material';
import { drawNest, type NestSprite } from '../art/nest';
import { REGION_PALETTE } from '../art/palette';
import { drawLandscape } from '../art/scenery';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { BIRDS } from '../data/birds';
import type { BirdDef } from '../data/types';
import { canFlyOut, isComplete, layerFill, placeOne, type RoundState } from '../logic/round';
import { makeButton } from '../ui/button';
import { addHud } from '../ui/hud';
import { textFor } from '../ui/text';

const NEST_X = 500;
const NEST_Y = 330;
const NEST_SCALE = 1.5;
const TRAY_Y = 640;
const PANEL_X = 1030;
const DROP_PADDING = 70;

interface LayerRow {
  check: Phaser.GameObjects.Graphics;
  bar: Phaser.GameObjects.Graphics;
}

export class BuildScene extends Phaser.Scene {
  private round!: RoundState;
  private bird!: BirdDef;
  private nest!: NestSprite;
  private rows: LayerRow[] = [];
  private trayItems: Phaser.GameObjects.Container[] = [];
  private flyButton!: Phaser.GameObjects.Container;
  private hint!: Phaser.GameObjects.Text;
  private finished = false;

  constructor() {
    super('build');
  }

  create(data: { round: RoundState }): void {
    this.round = data.round;
    this.bird = BIRDS[this.round.birdId];
    this.rows = [];
    this.trayItems = [];
    this.finished = false;

    drawLandscape(this, this.bird.region, GAME_WIDTH, GAME_HEIGHT);
    this.cameras.main.fadeIn(300, 255, 255, 255);

    this.nest = drawNest(this, this.bird.id, NEST_X, NEST_Y, NEST_SCALE);
    const sprite = drawBird(this, this.bird.id, NEST_X - 300, NEST_Y + 170, 1.3);
    sprite.setFacing(1);
    this.time.addEvent({ delay: 2600, loop: true, callback: () => sprite.blink() });

    this.drawPanel();
    this.drawTray();

    this.flyButton = makeButton(this, PANEL_X, TRAY_Y, 'build.fly', () => this.flyOut(), { width: 320 });
    this.hint = textFor(this, GAME_WIDTH / 2 - 140, TRAY_Y - 95, 'build.drag', { size: 30, weight: '800', colour: '#ffffff' })
      .setStroke('#1F3B4D', 8)
      .setDepth(50);

    addHud(this);
    this.input.dragDistanceThreshold = 8;
    this.input.on('drag', this.onDrag, this);
    this.input.on('dragend', this.onDragEnd, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('drag', this.onDrag, this);
      this.input.off('dragend', this.onDragEnd, this);
    });
    this.refresh();
  }

  private drawPanel(): void {
    const top = 150;
    const rowH = 115;
    const bg = this.add.graphics();
    bg.fillStyle(0xfff8ec, 0.95);
    bg.fillRoundedRect(PANEL_X - 190, top - 20, 380, rowH * 3 + 20, 28);
    this.bird.layers.forEach((layer, i) => {
      const y = top + i * rowH + rowH / 2 - 10;
      drawMaterial(this, layer.material, PANEL_X - 130, y, 1);
      textFor(this, PANEL_X - 85, y - 18, `material.${layer.material}`, { size: 24, align: 'left' }).setOrigin(0, 0.5);
      const bar = this.add.graphics();
      const check = this.add.graphics({ x: PANEL_X + 150, y });
      check.fillStyle(0x6fbf5a);
      check.fillCircle(0, 0, 20);
      check.lineStyle(6, 0xffffff);
      check.beginPath();
      check.moveTo(-9, 1);
      check.lineTo(-2, 8);
      check.lineTo(10, -7);
      check.strokePath();
      this.rows.push({ check, bar });
    });
  }

  private drawTray(): void {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.75);
    g.fillRoundedRect(GAME_WIDTH / 2 - 140 - 130, TRAY_Y - 55, 260, 110, 40);
    this.round.carried.forEach((m, i) => {
      const x = GAME_WIDTH / 2 - 140 + (i - (this.round.carried.length - 1) / 2) * 110;
      const item = drawMaterial(this, m, x, TRAY_Y, 1.4);
      item.setData('home', { x, y: TRAY_Y });
      // container hit areas start at the top-left corner
      item.setInteractive(new Phaser.Geom.Rectangle(-20, -20, 96, 96), Phaser.Geom.Rectangle.Contains);
      this.input.setDraggable(item);
      item.on('pointerdown', () => sfx.play('pop'));
      this.bob(item);
      this.trayItems.push(item);
    });
  }

  private bob(item: Phaser.GameObjects.Container): void {
    const home = item.getData('home') as { x: number; y: number };
    this.tweens.add({ targets: item, y: home.y - 6, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private onDrag(_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container, x: number, y: number): void {
    this.tweens.killTweensOf(obj);
    obj.setPosition(x, y).setScale(1.6).setDepth(100);
  }

  private onDragEnd(_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container): void {
    if (this.finished || !this.overNest(obj.x, obj.y)) {
      this.sendHome(obj);
      return;
    }
    const result = placeOne(this.round);
    if (result.placed === null) {
      this.sendHome(obj);
      return;
    }
    const zone = this.nest.zone(this.round.layerIndex);
    this.round = result.state;
    // Lock at once: the finish animation takes a moment, and a tap on "fly out" then must not escape.
    if (result.roundComplete) {
      this.finished = true;
      this.flyButton.setVisible(false);
    }
    obj.disableInteractive();
    this.trayItems = this.trayItems.filter((t) => t !== obj);
    const layer = this.bird.layers[Math.min(this.round.layerIndex - (result.layerCompleted ? 1 : 0), 2)]!;
    this.tweens.add({
      targets: obj,
      x: NEST_X + zone.x * NEST_SCALE,
      y: NEST_Y + zone.y * NEST_SCALE,
      scale: 0.4,
      alpha: 0,
      duration: 260,
      ease: 'Quad.easeIn',
      onComplete: () => {
        obj.destroy();
        sfx.play(layer.settleSound);
        wiggle(this, this.nest.container);
        this.refresh();
        if (result.layerCompleted) this.layerDone();
        if (result.roundComplete) this.roundDone();
      },
    });
  }

  private overNest(x: number, y: number): boolean {
    const z = this.nest.zone(this.round.layerIndex);
    const cx = NEST_X + z.x * NEST_SCALE;
    const cy = NEST_Y + z.y * NEST_SCALE;
    const rx = z.rx * NEST_SCALE + DROP_PADDING;
    const ry = z.ry * NEST_SCALE + DROP_PADDING;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  }

  private sendHome(obj: Phaser.GameObjects.Container): void {
    const home = obj.getData('home') as { x: number; y: number };
    // A real miss gets a boing; a tap that barely moved the item just settles back.
    if (Phaser.Math.Distance.Between(obj.x, obj.y, home.x, home.y) > 30) sfx.play('boing');
    this.tweens.add({
      targets: obj,
      x: home.x,
      y: home.y,
      scale: 1.4,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        obj.setDepth(0);
        if (obj.active && !this.finished) this.bob(obj);
      },
    });
  }

  private layerDone(): void {
    sfx.play('chime');
    const z = this.nest.zone(Math.max(0, this.round.layerIndex - 1));
    for (let k = 0; k < 3; k++) {
      this.time.delayedCall(k * 120, () => sparkle(this, NEST_X + z.x * NEST_SCALE + (k - 1) * 60, NEST_Y + z.y * NEST_SCALE - 20));
    }
  }

  private roundDone(): void {
    this.finished = true;
    this.flyButton.setVisible(false);
    this.time.delayedCall(350, () => {
      sfx.play(`chirp_${this.bird.id}`);
      hearts(this, NEST_X, NEST_Y - 60);
    });
    this.time.delayedCall(1350, () => {
      this.cameras.main.fadeOut(400, 255, 255, 255);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
        this.scene.start('hatch', { birdId: this.bird.id }),
      );
    });
  }

  private flyOut(): void {
    if (this.finished || !canFlyOut(this.round)) return;
    this.finished = true; // leaving: refuse further drops and taps during the fade
    // Items still in the tray stay carried: nothing is lost.
    this.cameras.main.fadeOut(250, 255, 255, 255);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start('gather', { round: this.round, fromBuild: true }),
    );
  }

  private refresh(): void {
    const s = this.round;
    this.nest.setProgress(s.layerIndex, layerFill(s));
    this.nest.highlightLayer(isComplete(s) ? null : s.layerIndex);
    const top = 150;
    const rowH = 115;
    this.rows.forEach((row, i) => {
      const y = top + i * rowH + rowH / 2 - 10;
      const done = i < s.layerIndex;
      const current = i === s.layerIndex;
      row.check.setVisible(done);
      row.bar.clear();
      if (!done) {
        const w = 150;
        const x = PANEL_X - 85;
        row.bar.fillStyle(0xe8dccb);
        row.bar.fillRoundedRect(x, y + 14, w, 16, 8);
        if (current && s.placedInLayer > 0) {
          row.bar.fillStyle(REGION_PALETTE[this.bird.region].accent);
          row.bar.fillRoundedRect(x, y + 14, Math.max(16, w * layerFill(s)), 16, 8);
        }
      }
    });
    const empty = this.trayItems.length === 0;
    this.hint.setVisible(!empty && !this.finished);
    this.tweens.killTweensOf(this.flyButton);
    this.flyButton.setScale(1);
    if (empty && !this.finished) {
      this.tweens.add({ targets: this.flyButton, scale: 1.08, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }
}
