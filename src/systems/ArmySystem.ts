import Phaser from 'phaser';
import { PLAYER_Y } from '../config/projection';

const MAX_VISIBLE_SOLDIERS = 110;

export interface ArmyStats {
  damage: number;
  fireRate: number;
  healthMultiplier: number;
}

export class ArmySystem {
  x = 375;
  y = PLAYER_Y;
  count: number;
  damage: number;
  fireRate: number;
  private readonly soldiers: Phaser.GameObjects.Image[] = [];
  private readonly countText: Phaser.GameObjects.Text;
  private visibleCount = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    startCount: number,
    stats: ArmyStats
  ) {
    this.count = startCount;
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;

    for (let i = 0; i < MAX_VISIBLE_SOLDIERS; i += 1) {
      const soldier = scene.add.image(this.x, this.y, 'soldier').setDepth(30).setScale(0.72);
      this.soldiers.push(soldier);
    }

    this.countText = scene.add
      .text(this.x, this.y - 92, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '42px',
        color: '#f8fafc',
        fontStyle: 'bold',
        stroke: '#0b1020',
        strokeThickness: 8
      })
      .setOrigin(0.5)
      .setDepth(55);

    this.layout(true);
  }

  update(targetX: number, delta: number): void {
    const moveFactor = 1 - Math.pow(0.002, delta / 1000);
    this.x = Phaser.Math.Linear(this.x, targetX, moveFactor);
    this.layout();
  }

  add(count: number): void {
    this.count = Phaser.Math.Clamp(this.count + Math.floor(count), 0, 9999);
    this.layout(true);
  }

  multiply(value: number): void {
    this.count = Phaser.Math.Clamp(Math.floor(this.count * value), 0, 9999);
    this.layout(true);
  }

  divide(value: number): void {
    this.count = Phaser.Math.Clamp(Math.floor(this.count / value), 0, 9999);
    this.layout(true);
  }

  damageArmy(amount: number): number {
    const loss = Phaser.Math.Clamp(Math.ceil(amount), 0, this.count);
    this.count -= loss;
    this.layout(true);
    return loss;
  }

  buffDamage(percent: number): void {
    this.damage *= 1 + percent / 100;
  }

  buffFireRate(percent: number): void {
    this.fireRate *= 1 + percent / 100;
  }

  getVolleyPower(visualBullets: number): number {
    const bulletCount = Math.max(1, visualBullets);
    return Math.max(1, (this.count * this.damage) / bulletCount);
  }

  getShooters(): Array<{ x: number; y: number }> {
    const active = this.soldiers.filter((soldier) => soldier.visible);
    const desired = Math.min(18, active.length);

    if (desired <= 0) {
      return [];
    }

    const step = Math.max(1, Math.floor(active.length / desired));
    const shooters: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < active.length && shooters.length < desired; i += step) {
      shooters.push({ x: active[i].x, y: active[i].y - 16 });
    }

    return shooters;
  }

  destroy(): void {
    this.soldiers.forEach((soldier) => soldier.destroy());
    this.countText.destroy();
  }

  private layout(force = false): void {
    const nextVisible = Math.min(MAX_VISIBLE_SOLDIERS, Math.max(0, this.count));

    if (force || nextVisible !== this.visibleCount) {
      this.visibleCount = nextVisible;
      this.soldiers.forEach((soldier, index) => soldier.setVisible(index < this.visibleCount));
    }

    const columns = Phaser.Math.Clamp(Math.ceil(Math.sqrt(this.visibleCount) * 1.35), 4, 13);
    const spacing = this.count > 90 ? 16 : this.count > 50 ? 19 : 23;

    for (let i = 0; i < this.soldiers.length; i += 1) {
      const soldier = this.soldiers[i];

      if (!soldier.visible) {
        continue;
      }

      const row = Math.floor(i / columns);
      const col = i % columns;
      const rowCount = Math.min(columns, this.visibleCount - row * columns);
      const offsetX = (col - (rowCount - 1) / 2) * spacing;
      const offsetY = row * spacing * 0.48;
      const jitter = Math.sin(i * 12.989) * 1.8;
      const scale = this.count > 120 ? 0.5 : this.count > 70 ? 0.58 : 0.7;

      soldier.setPosition(this.x + offsetX + jitter, this.y + offsetY);
      soldier.setScale(scale);
      soldier.setDepth(30 + row * 0.02);
    }

    this.countText.setPosition(this.x, this.y - 102);
    this.countText.setText(`${this.count}`);
  }
}
