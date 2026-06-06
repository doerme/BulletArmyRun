import Phaser from 'phaser';
import type { ResultData } from '../types/game';
import { Button } from '../ui/Button';

export class ResultScene extends Phaser.Scene {
  private result!: ResultData;

  constructor() {
    super('ResultScene');
  }

  init(result: ResultData): void {
    this.result = result;
  }

  create(): void {
    const victory = this.result.victory;
    const bg = this.add.graphics();
    bg.fillStyle(victory ? 0x052e16 : 0x3f1212, 1);
    bg.fillRect(0, 0, 750, 1334);
    bg.fillStyle(0x111827, 0.78);
    bg.fillRoundedRect(82, 190, 586, 800, 8);

    this.add
      .text(375, 300, victory ? '胜利' : '失败', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '72px',
        color: victory ? '#86efac' : '#fecaca',
        fontStyle: 'bold',
        stroke: '#0b1020',
        strokeThickness: 8
      })
      .setOrigin(0.5);

    const lines = [
      `关卡：${this.result.level}`,
      `剩余小兵：${this.result.armyRemaining}`,
      `击破目标：${this.result.kills}`,
      `获得金币：${this.result.coinsEarned}`
    ];

    lines.forEach((line, index) => {
      this.add
        .text(375, 430 + index * 74, line, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '34px',
          color: '#f8fafc',
          fontStyle: index === 3 ? 'bold' : undefined
        })
        .setOrigin(0.5);
    });

    new Button(this, 375, 762, victory ? '下一关' : '重新挑战', 350, victory ? 0x16a34a : 0xdc2626, () => {
      this.scene.start('GameScene', { level: victory ? Math.min(30, this.result.level + 1) : this.result.level });
    });

    new Button(this, 375, 872, '返回升级', 350, 0x2563eb, () => {
      this.scene.start('MenuScene');
    });
  }
}
