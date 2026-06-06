import Phaser from 'phaser';
import { PLAYER_Y, ROAD_LEFT, ROAD_RIGHT, projectAtDepth, projectWorld } from '../config/projection';
import type { EnemyConfig, GateConfig, LevelConfig } from '../types/game';

export interface GateActor {
  config: GateConfig;
  group: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  passed: boolean;
}

export interface EnemyActor {
  config: EnemyConfig;
  group: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Image;
  hpBar: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
  hp: number;
  maxHp: number;
  alive: boolean;
  rewardGranted: boolean;
  attackCooldown: number;
}

const themeColors: Record<LevelConfig['theme'], { road: number; side: number; stripe: number; shoulder: number }> = {
  harbor: { road: 0x374151, side: 0x1d4ed8, stripe: 0x93c5fd, shoulder: 0x172554 },
  desert: { road: 0x78716c, side: 0xca8a04, stripe: 0xfde68a, shoulder: 0x713f12 },
  city: { road: 0x334155, side: 0x0f766e, stripe: 0x5eead4, shoulder: 0x134e4a }
};

export class LevelSystem {
  progress = 0;
  speed = 225;
  bossFight = false;
  readonly gates: GateActor[] = [];
  readonly enemies: EnemyActor[] = [];
  readonly boss: EnemyActor;
  private readonly road: Phaser.GameObjects.Graphics;
  private readonly stripeGroup: Phaser.GameObjects.Rectangle[] = [];
  private readonly roadTiles: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    readonly level: LevelConfig
  ) {
    this.road = scene.add.graphics().setDepth(0);
    this.createRoad();
    this.createStripes();
    this.createRoadTiles();
    level.gates.forEach((gate) => this.gates.push(this.createGate(gate)));
    level.enemies.forEach((enemy) => this.enemies.push(this.createEnemy(enemy)));
    this.boss = this.createEnemy(level.boss);
    this.boss.group.setVisible(false);
  }

  update(delta: number): void {
    if (!this.bossFight) {
      this.progress = Math.min(this.level.length - 245, this.progress + (this.speed * delta) / 1000);

      if (this.progress >= this.level.length - 250) {
        this.bossFight = true;
      }
    }

    this.updateStripes();
    this.gates.forEach((gate) => {
      this.positionGate(gate);
      gate.group.setVisible(!gate.passed && gate.group.y > -100 && gate.group.y < 1450);
    });

    this.enemies.forEach((enemy) => {
      this.positionEnemy(enemy);
      enemy.group.setVisible(enemy.alive && enemy.group.y > -140 && enemy.group.y < 1360);
    });

    if (this.bossFight) {
      this.boss.group.setPosition(375, 352).setScale(0.95);
      this.boss.group.setVisible(this.boss.alive);
    } else {
      this.positionEnemy(this.boss);
    }
  }

  getActiveEnemies(): EnemyActor[] {
    const regular = this.enemies.filter((enemy) => enemy.alive && enemy.group.visible && enemy.group.y > 150 && enemy.group.y < 965);

    if (this.bossFight && this.boss.alive) {
      return [this.boss, ...regular];
    }

    return regular;
  }

  markEnemyHit(enemy: EnemyActor, damage: number): boolean {
    enemy.hp = Math.max(0, enemy.hp - damage);
    enemy.hpFill.setScale(enemy.hp / enemy.maxHp, 1);

    if (enemy.hp <= 0 && enemy.alive) {
      enemy.alive = false;
      enemy.group.setVisible(false);
      return true;
    }

    return false;
  }

  destroy(): void {
    this.road.destroy();
    this.stripeGroup.forEach((stripe) => stripe.destroy());
    this.roadTiles.forEach((tile) => tile.destroy());
    this.gates.forEach((gate) => gate.group.destroy());
    this.enemies.forEach((enemy) => enemy.group.destroy());
    this.boss.group.destroy();
  }

  private toScreenY(distance: number): number {
    return projectWorld(375, distance, this.progress).y;
  }

  private createRoad(): void {
    const colors = themeColors[this.level.theme];
    const topLeft = projectAtDepth(ROAD_LEFT, 1420);
    const topRight = projectAtDepth(ROAD_RIGHT, 1420);
    const bottomLeft = projectAtDepth(ROAD_LEFT - 40, -90);
    const bottomRight = projectAtDepth(ROAD_RIGHT + 40, -90);

    this.road.clear();
    this.road.fillStyle(colors.side, 1);
    this.road.fillRect(0, 0, 750, 1334);

    this.road.fillStyle(colors.shoulder, 1);
    this.road.beginPath();
    this.road.moveTo(bottomLeft.x - 42, bottomLeft.y + 80);
    this.road.lineTo(topLeft.x - 26, topLeft.y);
    this.road.lineTo(topRight.x + 26, topRight.y);
    this.road.lineTo(bottomRight.x + 42, bottomRight.y + 80);
    this.road.closePath();
    this.road.fillPath();

    this.road.fillStyle(colors.road, 1);
    this.road.beginPath();
    this.road.moveTo(bottomLeft.x, bottomLeft.y + 80);
    this.road.lineTo(topLeft.x, topLeft.y);
    this.road.lineTo(topRight.x, topRight.y);
    this.road.lineTo(bottomRight.x, bottomRight.y + 80);
    this.road.closePath();
    this.road.fillPath();

    this.road.lineStyle(10, 0x0f172a, 0.24);
    this.road.lineBetween(bottomLeft.x, bottomLeft.y + 80, topLeft.x, topLeft.y);
    this.road.lineBetween(bottomRight.x, bottomRight.y + 80, topRight.x, topRight.y);
  }

  private createStripes(): void {
    const colors = themeColors[this.level.theme];

    for (let i = 0; i < 13; i += 1) {
      this.stripeGroup.push(this.scene.add.rectangle(375, i * 140, 9, 70, colors.stripe, 0.58).setDepth(4));
    }
  }

  private createRoadTiles(): void {
    for (let i = 0; i < 18; i += 1) {
      const x = i % 2 === 0 ? 238 : 512;
      const tile = this.scene.add.image(x, PLAYER_Y, 'road-tile').setDepth(2).setAlpha(0.18).setRotation(Math.PI / 4);
      this.roadTiles.push(tile);
    }
  }

  private updateStripes(): void {
    this.stripeGroup.forEach((stripe, index) => {
      const depth = ((index * 150 + this.progress * 0.9) % 1600) - 120;
      const point = projectAtDepth(375, depth);
      stripe.setPosition(point.x, point.y);
      stripe.setScale(point.scale, point.scale * 0.72);
    });

    this.roadTiles.forEach((tile, index) => {
      const depth = ((index * 96 + this.progress * 0.75) % 1550) - 110;
      const worldX = index % 2 === 0 ? 238 : 512;
      const point = projectAtDepth(worldX, depth);
      tile.setPosition(point.x, point.y);
      tile.setScale(point.scale * 1.25, point.scale * 0.58);
      tile.setDepth(2 + point.y / 1500);
    });
  }

  private createGate(config: GateConfig): GateActor {
    const good = config.kind === 'add' || config.kind === 'multiply' || config.kind === 'damage' || config.kind === 'fireRate';
    const texture = good ? (config.kind === 'damage' || config.kind === 'fireRate' ? 'gate-boost' : 'gate-good') : 'gate-bad';
    const point = projectWorld(config.x, config.y, this.progress);
    const group = this.scene.add.container(point.x, point.y).setDepth(15);
    const body = this.scene.add.image(0, 0, texture).setScale(config.width / 256, 0.92);
    const label = this.scene.add
      .text(0, 0, this.getGateLabel(config), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '40px',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#0b1020',
        strokeThickness: 7
      })
      .setOrigin(0.5);

    group.add([body, label]);
    group.setScale(point.scale);

    return { config, group, body, label, passed: false };
  }

  private createEnemy(config: EnemyConfig): EnemyActor {
    const point = projectWorld(config.x, config.y, this.progress);
    const group = this.scene.add.container(point.x, point.y).setDepth(config.kind === 'boss' ? 22 : 18);
    const isBoss = config.kind === 'boss';
    const texture = this.getEnemyTexture(config.kind);
    const bodyScale = isBoss ? 0.9 : config.kind === 'barrier' ? 0.88 : config.kind === 'turret' ? 0.82 : 0.78;
    const body = this.scene.add.image(0, 0, texture).setScale(bodyScale);
    const label = this.scene.add
      .text(0, isBoss ? -96 : -58, isBoss ? 'BOSS' : config.kind.toUpperCase(), {
        fontFamily: 'Arial, sans-serif',
        fontSize: isBoss ? '30px' : '20px',
        color: '#f8fafc',
        fontStyle: 'bold',
        stroke: '#111827',
        strokeThickness: 5
      })
      .setOrigin(0.5);
    const hpBar = this.scene.add.rectangle(0, isBoss ? 86 : 47, isBoss ? 180 : 86, 12, 0x111827, 0.9);
    const hpFill = this.scene.add.rectangle(-(isBoss ? 90 : 43), isBoss ? 86 : 47, isBoss ? 180 : 86, 12, 0x22c55e, 1);
    hpFill.setOrigin(0, 0.5);
    group.add([body, label, hpBar, hpFill]);
    group.setScale(point.scale);

    return {
      config,
      group,
      body,
      hpBar,
      hpFill,
      label,
      hp: config.hp,
      maxHp: config.hp,
      alive: true,
      rewardGranted: false,
      attackCooldown: 0
    };
  }

  private positionGate(gate: GateActor): void {
    const point = projectWorld(gate.config.x, gate.config.y, this.progress);
    gate.group.setPosition(point.x, point.y).setScale(point.scale);
    gate.group.setDepth(12 + point.y / 120);
  }

  private positionEnemy(enemy: EnemyActor): void {
    const point = projectWorld(enemy.config.x, enemy.config.y, this.progress);
    enemy.group.setPosition(point.x, point.y).setScale(point.scale);
    enemy.group.setDepth((enemy.config.kind === 'boss' ? 24 : 18) + point.y / 120);
  }

  private getEnemyTexture(kind: EnemyConfig['kind']): string {
    if (kind === 'shield') return 'enemy-shield';
    if (kind === 'turret') return 'enemy-turret';
    if (kind === 'barrier') return 'enemy-barrier';
    if (kind === 'boss') return 'enemy-boss';
    return 'enemy-grunt';
  }

  private getGateLabel(config: GateConfig): string {
    if (config.kind === 'add') return `+${config.value}`;
    if (config.kind === 'multiply') return `x${config.value}`;
    if (config.kind === 'subtract') return `-${config.value}`;
    if (config.kind === 'divide') return `/${config.value}`;
    if (config.kind === 'damage') return `DMG +${config.value}%`;
    return `SPD +${config.value}%`;
  }
}
