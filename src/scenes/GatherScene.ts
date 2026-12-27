import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { drawBird, type BirdSprite } from '../art/bird';
import { sparkle, squash, wiggle } from '../art/fx';
import { drawMaterial } from '../art/material';
import { drawNest, type NestSprite } from '../art/nest';
import { REGION_PALETTE } from '../art/palette';
import { drawLandscape } from '../art/scenery';
import { GAME_HEIGHT, GAME_WIDTH, WORLD_WIDTH } from '../config';
import { BIRDS } from '../data/birds';
import type { BirdDef, MaterialId, RegionId } from '../data/types';
import { DEFAULT_FLIGHT, stepFlight, type FlightVelocity } from '../logic/flight';
import { layerFill, materialStatus, tryPickup, type RoundState } from '../logic/round';
import { addHud, type Hud } from '../ui/hud';
import { textFor } from '../ui/text';

const NEST_X = 2300;
const RESPAWN_MS = 3000;
const MESSAGE_COOLDOWN_MS = 1500;
const COPIES_PER_MATERIAL = 4;
const COPIES_PER_WRONG = 2;

interface Item {
  material: MaterialId;
  zone: Phaser.GameObjects.Zone;
  view: Phaser.GameObjects.Container;
  lock: Phaser.GameObjects.Graphics;
  homeY: number;
  floating: boolean;
  available: boolean;
  quietUntil: number;
}

interface Obstacle {
  x: number;
  w: number;
  h: number;
  colour: number;
}

const OBSTACLES: Record<RegionId, Obstacle[]> = {
  garden: [
    { x: 760, w: 140, h: 70, colour: 0xd8b48a },
    { x: 1480, w: 46, h: 230, colour: 0x7a5638 },
  ],
  savanna: [
    { x: 820, w: 110, h: 110, colour: 0xc48a52 },
    { x: 1520, w: 50, h: 240, colour: 0x6b4e2e },
  ],
  barn: [
    { x: 780, w: 130, h: 80, colour: 0xe6c35c },
    { x: 1500, w: 40, h: 150, colour: 0x8e4f38 },
  ],
};

export class GatherScene extends Phaser.Scene {
  private round!: RoundState;
  private bird!: BirdDef;
  private hud!: Hud;
  private sprite!: BirdSprite;
  private body!: Phaser.GameObjects.Zone;
  private nest!: NestSprite;
  private glow!: Phaser.GameObjects.Graphics;
  private arrow!: Phaser.GameObjects.Container;
  private hint?: Phaser.GameObjects.Text;
  private items: Item[] = [];
  private velocity: FlightVelocity = { vx: 0, vy: 0, gliding: false, facing: 1 };
  private tapQueued = false;
  private wasGrounded = false;
  private leaving = false;
  private groundY = 0;
  private taps = 0;
  private nestHintUntil = 0;
  private space?: Phaser.Input.Keyboard.Key;

  constructor() {
    super('gather');
  }

  create(data: { round: RoundState; fromBuild?: boolean }): void {
    this.round = data.round;
    this.bird = BIRDS[this.round.birdId];
    this.items = [];
    this.leaving = false;
    this.taps = 0;
    this.tapQueued = false;
    this.wasGrounded = false;
    this.nestHintUntil = 0;
    this.velocity = { vx: 0, vy: 0, gliding: false, facing: data.fromBuild ? -1 : 1 };

    this.groundY = drawLandscape(this, this.bird.region, WORLD_WIDTH, GAME_HEIGHT);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, this.groundY);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);

    const obstacles = this.drawObstacles();
    this.drawNestSite();
    this.placeItems();

    const startX = data.fromBuild ? NEST_X - 220 : 200;
    this.body = this.add.zone(startX, this.groundY - 40, 56, 48);
    this.physics.add.existing(this.body);
    const b = this.arcade(this.body);
    b.setCollideWorldBounds(true).setBounce(0.3, 0.2);
    this.physics.add.collider(this.body, obstacles);
    this.sprite = drawBird(this, this.bird.id, startX, this.groundY - 40, 1.1);
    this.sprite.setFacing(this.velocity.facing);
    this.sprite.container.setDepth(500);
    this.cameras.main.startFollow(this.sprite.container, true, 0.12, 0.12);

    for (const item of this.items) {
      this.physics.add.overlap(this.body, item.zone, () => this.touchItem(item));
    }

    this.hud = addHud(this, { carry: true });
    this.hud.showCarry(this.round.carried);
    this.arrow = this.makeArrow();

    if (!data.fromBuild) {
      this.hint = textFor(this, GAME_WIDTH / 2, 150, 'gather.hint', { size: 40, weight: '800', colour: '#ffffff' })
        .setStroke('#1F3B4D', 10)
        .setScrollFactor(0)
        .setDepth(1900);
    }

    const onDown = (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length === 0) this.tapQueued = true;
    };
    this.input.on('pointerdown', onDown);
    this.space = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.space?.on('down', () => (this.tapQueued = true));

    sfx.startLoop(`amb_${this.bird.region}`);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.stopLoop();
      this.input.off('pointerdown', onDown);
    });
    this.refreshItems();
  }

  private arcade(o: Phaser.GameObjects.GameObject): Phaser.Physics.Arcade.Body {
    return o.body as Phaser.Physics.Arcade.Body;
  }

  private drawObstacles(): Phaser.Physics.Arcade.StaticGroup {
    const group = this.physics.add.staticGroup();
    for (const o of OBSTACLES[this.bird.region]) {
      const g = this.add.graphics();
      const top = this.groundY - o.h;
      g.fillStyle(o.colour);
      g.fillRoundedRect(o.x - o.w / 2, top, o.w, o.h, Math.min(18, o.w / 3));
      if (o.h > 200) {
        // a tree: trunk plus a soft round canopy (decoration only)
        const leaves = this.bird.region === 'savanna' ? 0x8fae4a : 0x6fae4a;
        g.fillStyle(leaves);
        if (this.bird.region === 'savanna') g.fillEllipse(o.x, top, 300, 70);
        else if (this.bird.region === 'garden') {
          g.fillCircle(o.x, top - 20, 80);
          g.fillCircle(o.x - 70, top + 10, 55);
          g.fillCircle(o.x + 70, top + 10, 55);
        }
      }
      const zone = this.add.zone(o.x, top + o.h / 2, o.w, o.h);
      group.add(zone);
    }
    return group;
  }

  private drawNestSite(): void {
    const region = this.bird.region;
    const g = this.add.graphics();
    let y: number;
    if (region === 'garden') {
      // the stump stands on the ground; its nook is low down
      y = this.groundY - 150;
    } else if (region === 'savanna') {
      y = 330;
      g.fillStyle(0x6b4e2e);
      g.fillRect(NEST_X - 160, 210, 34, this.groundY - 210);
      g.fillStyle(0x8fae4a);
      g.fillEllipse(NEST_X - 180, 200, 360, 70);
    } else {
      y = 300;
      g.fillStyle(0xb5543c);
      g.fillRect(NEST_X - 200, 150, 460, this.groundY - 150);
      g.fillStyle(0x8e3f2c);
      g.fillTriangle(NEST_X - 230, 160, NEST_X + 30, 40, NEST_X + 290, 160);
      g.fillStyle(0xf3e6d0);
      g.fillRect(NEST_X - 60, this.groundY - 160, 120, 160);
    }
    this.nest = drawNest(this, this.bird.id, NEST_X, y, 0.8);
    this.nest.setProgress(this.round.layerIndex, layerFill(this.round));
    const zone = this.nest.zone(this.round.layerIndex);
    const cx = NEST_X + zone.x * 0.8;
    const cy = y + zone.y * 0.8;
    this.glow = this.add.graphics({ x: cx, y: cy });
    this.glow.fillStyle(0xffe27a, 0.35);
    this.glow.fillCircle(0, 0, 90);
    this.glow.lineStyle(5, 0xffd65c, 0.9);
    this.glow.strokeCircle(0, 0, 90);
    this.tweens.add({ targets: this.glow, scale: 1.12, alpha: 0.6, duration: 650, yoyo: true, repeat: -1 });

    const nestZone = this.add.zone(cx, cy, 150, 150);
    this.physics.add.existing(nestZone, true);
    this.time.delayedCall(0, () => this.physics.add.overlap(this.body, nestZone, () => this.reachNest()));
  }

  private placeItems(): void {
    const spots: { material: MaterialId; floating: boolean }[] = [];
    for (const l of this.bird.layers) {
      const floating = l.material === 'feathers' || l.material === 'seed_heads_feathers';
      for (let i = 0; i < COPIES_PER_MATERIAL; i++) spots.push({ material: l.material, floating });
    }
    for (const w of this.bird.wrongItems) for (let i = 0; i < COPIES_PER_WRONG; i++) spots.push({ material: w, floating: false });

    // Shuffle with a fixed pattern so layers are spread across the world.
    const order = spots.map((s, i) => ({ s, k: (i * 7919) % spots.length })).sort((a, b) => a.k - b.k);
    const minX = 330;
    const maxX = NEST_X - 330;
    order.forEach(({ s }, i) => {
      const x = minX + ((maxX - minX) * (i + 0.5)) / order.length;
      const lift = s.floating ? 200 + ((i * 53) % 220) : i % 3 === 0 ? 110 + ((i * 37) % 120) : 26;
      this.addItem(s.material, x, this.groundY - lift, s.floating);
    });
  }

  private addItem(material: MaterialId, x: number, y: number, floating: boolean): void {
    const view = drawMaterial(this, material, x, y, 1.15);
    const lock = this.add.graphics({ x: 22, y: -22 });
    lock.fillStyle(0xffffff);
    lock.fillCircle(0, 0, 14);
    lock.fillStyle(0x7a7a8a);
    lock.fillRoundedRect(-7, -2, 14, 11, 3);
    lock.lineStyle(3, 0x7a7a8a);
    lock.beginPath();
    lock.arc(0, -2, 5, Math.PI, 0);
    lock.strokePath();
    view.add(lock);
    const zone = this.add.zone(x, y, 58, 58);
    this.physics.add.existing(zone, true);
    const item: Item = { material, zone, view, lock, homeY: y, floating, available: true, quietUntil: 0 };
    this.tweens.add({
      targets: view,
      y: y - (floating ? 14 : 5),
      angle: floating ? 8 : 0,
      duration: floating ? 1600 : 1100 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.items.push(item);
  }

  private refreshItems(): void {
    for (const it of this.items) {
      const status = materialStatus(this.round, it.material);
      const visible = it.available && status !== 'done';
      it.view.setVisible(visible);
      this.arcade(it.zone).enable = visible;
      it.view.setAlpha(status === 'locked' ? 0.5 : 1);
      it.lock.setVisible(status === 'locked');
    }
  }

  private touchItem(item: Item): void {
    if (!item.available || this.leaving || this.time.now < item.quietUntil) return;
    const { state, result } = tryPickup(this.round, item.material);
    const at = this.sprite.container;
    switch (result.kind) {
      case 'picked': {
        this.round = state;
        item.available = false;
        sfx.play('pop');
        sparkle(this, item.view.x, item.view.y);
        squash(this, this.sprite.body);
        this.tweens.add({
          targets: item.view,
          x: at.x,
          y: at.y,
          scale: 0.2,
          duration: 220,
          onComplete: () => {
            item.view.setVisible(false).setScale(1.15).setPosition(item.zone.x, item.homeY);
          },
        });
        this.arcade(item.zone).enable = false;
        this.hud.showCarry(this.round.carried);
        this.time.delayedCall(RESPAWN_MS, () => {
          item.available = true;
          this.refreshItems();
          if (item.view.visible) {
            item.view.setScale(0.2);
            this.tweens.add({ targets: item.view, scale: 1.15, duration: 260, ease: 'Back.easeOut' });
          }
        });
        if (this.round.carried.length === 1) this.time.delayedCall(250, () => this.hud.bubble(at.x, at.y, 'gather.to_nest'));
        break;
      }
      case 'wrong':
        item.quietUntil = this.time.now + MESSAGE_COOLDOWN_MS;
        sfx.play('boing');
        this.tweens.add({ targets: item.view, y: item.homeY - 40, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
        this.hud.bubble(at.x, at.y, result.messageKey);
        break;
      case 'locked':
        item.quietUntil = this.time.now + MESSAGE_COOLDOWN_MS;
        wiggle(this, item.view);
        this.hud.bubble(at.x, at.y, 'gather.later');
        break;
      case 'handsFull':
        item.quietUntil = this.time.now + MESSAGE_COOLDOWN_MS;
        this.hud.bubble(at.x, at.y, 'gather.full');
        break;
      case 'enough':
        item.quietUntil = this.time.now + MESSAGE_COOLDOWN_MS;
        this.hud.bubble(at.x, at.y, 'gather.enough');
        break;
    }
    this.refreshItems();
  }

  private reachNest(): void {
    if (this.leaving) return;
    if (this.round.carried.length === 0) {
      if (this.time.now > this.nestHintUntil) {
        this.nestHintUntil = this.time.now + MESSAGE_COOLDOWN_MS * 2;
        this.hud.bubble(this.sprite.container.x, this.sprite.container.y, 'gather.bring');
      }
      return;
    }
    this.leaving = true;
    sfx.play(`chirp_${this.bird.id}`);
    this.cameras.main.fadeOut(300, 255, 255, 255);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('build', { round: this.round }));
  }

  private makeArrow(): Phaser.GameObjects.Container {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(0, 0, 38);
    g.fillStyle(REGION_PALETTE[this.bird.region].accent);
    g.fillTriangle(-12, -20, -12, 20, 22, 0);
    const c = this.add.container(GAME_WIDTH - 60, GAME_HEIGHT / 2, [g]).setScrollFactor(0).setDepth(1900).setVisible(false);
    this.tweens.add({ targets: c, x: GAME_WIDTH - 48, duration: 500, yoyo: true, repeat: -1 });
    return c;
  }

  update(_time: number, deltaMs: number): void {
    if (this.leaving) return;
    const b = this.arcade(this.body);
    const pointer = this.input.activePointer;
    const holding = (pointer.isDown && pointer.downElement === this.game.canvas) || (this.space?.isDown ?? false);
    const side: -1 | 0 | 1 = pointer.isDown ? (pointer.x < GAME_WIDTH / 2 ? -1 : 1) : 0;
    const tapped = this.tapQueued;
    this.tapQueued = false;
    const grounded = b.blocked.down;

    const before = this.velocity.gliding;
    this.velocity = stepFlight({ ...this.velocity, vx: b.velocity.x, vy: b.velocity.y }, { tapped, holding, side }, grounded, deltaMs / 1000, DEFAULT_FLIGHT);
    b.setVelocity(this.velocity.vx, this.velocity.vy);

    if (tapped) {
      sfx.play('flap');
      this.sprite.flap();
      if (++this.taps === 3 && this.hint) this.tweens.add({ targets: this.hint, alpha: 0, duration: 400 });
    }
    if (this.velocity.gliding && !before) sfx.play('glide');
    if (grounded && !this.wasGrounded) {
      sfx.play('land');
      squash(this, this.sprite.body, 0.15);
    }
    this.wasGrounded = grounded;

    this.sprite.setGliding(this.velocity.gliding);
    this.sprite.setFacing(this.velocity.facing);
    this.sprite.container.setPosition(this.body.x, this.body.y);

    const cam = this.cameras.main;
    this.arrow.setVisible(this.round.carried.length > 0 && cam.scrollX + GAME_WIDTH < NEST_X - 60);
  }
}
