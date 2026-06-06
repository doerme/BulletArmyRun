import Phaser from 'phaser';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  create(): void {
    this.createSoldierTexture();
    this.createEnemyTexture('enemy-grunt', 0xf43f5e, 0x7f1d1d);
    this.createEnemyTexture('enemy-shield', 0x64748b, 0x1e293b, true);
    this.createTurretTexture();
    this.createBarrierTexture();
    this.createBossTexture();
    this.createBulletTexture();
    this.createGateTexture('gate-good', 0x2563eb, 0x93c5fd);
    this.createGateTexture('gate-bad', 0xdc2626, 0xfca5a5);
    this.createGateTexture('gate-boost', 0x7c3aed, 0xc4b5fd);
    this.createRoadTileTexture();
    this.scene.start('MenuScene');
  }

  private createSoldierTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.35);
    graphics.fillEllipse(28, 52, 40, 16);
    graphics.fillStyle(0x16a34a, 1);
    graphics.fillRoundedRect(15, 22, 26, 28, 8);
    graphics.fillStyle(0x86efac, 1);
    graphics.fillCircle(28, 21, 13);
    graphics.fillStyle(0x14532d, 1);
    graphics.fillRoundedRect(16, 15, 24, 10, 5);
    graphics.lineStyle(5, 0x1e293b, 1);
    graphics.lineBetween(40, 31, 55, 26);
    graphics.lineStyle(3, 0xf8fafc, 0.9);
    graphics.lineBetween(21, 19, 23, 19);
    graphics.lineBetween(33, 19, 35, 19);
    graphics.generateTexture('soldier', 64, 64);
    graphics.destroy();
  }

  private createEnemyTexture(key: string, color: number, dark: number, shield = false): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.35);
    graphics.fillEllipse(38, 72, 58, 20);
    graphics.fillStyle(color, 1);
    graphics.fillCircle(38, 38, 28);
    graphics.fillStyle(dark, 1);
    graphics.fillRoundedRect(19, 24, 38, 12, 6);
    graphics.fillStyle(0xf8fafc, 1);
    graphics.fillCircle(29, 38, 4);
    graphics.fillCircle(47, 38, 4);

    if (shield) {
      graphics.fillStyle(0xcbd5e1, 0.92);
      graphics.fillRoundedRect(44, 42, 24, 30, 6);
      graphics.lineStyle(4, 0x334155, 1);
      graphics.strokeRoundedRect(44, 42, 24, 30, 6);
    }

    graphics.generateTexture(key, 80, 86);
    graphics.destroy();
  }

  private createTurretTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.35);
    graphics.fillEllipse(42, 70, 66, 18);
    graphics.fillStyle(0x92400e, 1);
    graphics.fillRoundedRect(21, 44, 42, 24, 7);
    graphics.fillStyle(0xf97316, 1);
    graphics.fillCircle(42, 36, 25);
    graphics.lineStyle(8, 0x451a03, 1);
    graphics.lineBetween(42, 33, 72, 24);
    graphics.fillStyle(0xfef3c7, 1);
    graphics.fillCircle(35, 34, 4);
    graphics.fillCircle(49, 34, 4);
    graphics.generateTexture('enemy-turret', 88, 84);
    graphics.destroy();
  }

  private createBarrierTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.32);
    graphics.fillEllipse(70, 72, 118, 18);
    graphics.fillStyle(0x78350f, 1);
    graphics.fillRoundedRect(10, 18, 120, 48, 4);
    graphics.fillStyle(0xb45309, 1);
    graphics.fillRect(16, 24, 108, 12);
    graphics.fillStyle(0x451a03, 1);
    graphics.fillRect(28, 17, 10, 50);
    graphics.fillRect(78, 17, 10, 50);
    graphics.lineStyle(4, 0xf59e0b, 0.6);
    graphics.strokeRoundedRect(10, 18, 120, 48, 4);
    graphics.generateTexture('enemy-barrier', 140, 88);
    graphics.destroy();
  }

  private createBossTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.36);
    graphics.fillEllipse(84, 146, 136, 30);
    graphics.fillStyle(0x7f1d1d, 1);
    graphics.fillRoundedRect(41, 57, 86, 78, 18);
    graphics.fillStyle(0xef4444, 1);
    graphics.fillCircle(84, 57, 52);
    graphics.fillStyle(0x111827, 1);
    graphics.fillTriangle(45, 23, 64, 5, 65, 35);
    graphics.fillTriangle(103, 35, 104, 5, 123, 23);
    graphics.fillStyle(0xfef2f2, 1);
    graphics.fillCircle(66, 55, 7);
    graphics.fillCircle(102, 55, 7);
    graphics.lineStyle(8, 0x111827, 1);
    graphics.lineBetween(61, 88, 107, 88);
    graphics.generateTexture('enemy-boss', 168, 168);
    graphics.destroy();
  }

  private createBulletTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0xfef3c7, 0.45);
    graphics.fillEllipse(18, 18, 32, 14);
    graphics.fillStyle(0xfacc15, 1);
    graphics.fillEllipse(20, 18, 28, 10);
    graphics.fillStyle(0xf97316, 1);
    graphics.fillCircle(31, 18, 4);
    graphics.generateTexture('bullet', 40, 36);
    graphics.destroy();
  }

  private createGateTexture(key: string, color: number, edge: number): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x0f172a, 0.26);
    graphics.fillEllipse(128, 112, 220, 34);
    graphics.fillStyle(color, 0.9);
    graphics.fillRoundedRect(12, 22, 232, 82, 8);
    graphics.lineStyle(8, edge, 1);
    graphics.strokeRoundedRect(12, 22, 232, 82, 8);
    graphics.fillStyle(0xffffff, 0.15);
    graphics.fillRect(24, 34, 208, 16);
    graphics.fillStyle(edge, 1);
    graphics.fillRoundedRect(4, 16, 18, 98, 6);
    graphics.fillRoundedRect(234, 16, 18, 98, 6);
    graphics.generateTexture(key, 256, 128);
    graphics.destroy();
  }

  private createRoadTileTexture(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x334155, 1);
    graphics.fillRect(0, 0, 96, 96);
    graphics.lineStyle(2, 0x475569, 0.5);
    graphics.lineBetween(0, 0, 96, 96);
    graphics.lineBetween(96, 0, 0, 96);
    graphics.fillStyle(0xffffff, 0.04);
    graphics.fillRect(0, 0, 96, 14);
    graphics.generateTexture('road-tile', 96, 96);
    graphics.destroy();
  }
}
