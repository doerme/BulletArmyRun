import Phaser from 'phaser';
import { EconomySystem } from '../systems/EconomySystem';
import { Button } from '../ui/Button';

export class MenuScene extends Phaser.Scene {
  private economy!: EconomySystem;
  private coinText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private upgradeButtons: Button[] = [];

  constructor() {
    super('MenuScene');
  }

  create(): void {
    this.economy = new EconomySystem();
    this.drawBackground();

    this.add
      .text(375, 132, 'Bullet Army Run', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '52px',
        color: '#f8fafc',
        fontStyle: 'bold',
        stroke: '#0b1020',
        strokeThickness: 8
      })
      .setOrigin(0.5);

    this.add
      .text(375, 206, '倍增射击 · 小兵向前冲', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        color: '#cbd5e1'
      })
      .setOrigin(0.5);

    this.levelText = this.add
      .text(375, 290, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '34px',
        color: '#bfdbfe',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.coinText = this.add
      .text(375, 340, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '32px',
        color: '#fde68a',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    new Button(this, 375, 462, '开始冲锋', 360, 0x16a34a, () => {
      this.scene.start('GameScene', { level: this.economy.save.level });
    });

    this.add
      .text(108, 570, '升级', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '34px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5);

    this.createUpgradePanel();
    this.refresh();
  }

  private drawBackground(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x10141f, 1);
    graphics.fillRect(0, 0, 750, 1334);
    graphics.fillStyle(0x1e293b, 1);
    graphics.fillRoundedRect(74, 80, 602, 1120, 8);
    graphics.fillStyle(0x2563eb, 0.24);
    graphics.fillRect(74, 80, 602, 260);
    graphics.fillStyle(0x111827, 0.5);
    graphics.fillRoundedRect(94, 612, 562, 478, 8);
  }

  private createUpgradePanel(): void {
    this.economy.getUpgradeRows().forEach((row, index) => {
      const y = 672 + index * 112;
      this.add
        .text(124, y - 24, row.label, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '27px',
          color: '#f8fafc',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);
      this.add
        .text(124, y + 22, `Lv.${row.level}  ${row.value}`, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '22px',
          color: '#94a3b8'
        })
        .setName(`upgrade-${row.kind}-value`)
        .setOrigin(0, 0.5);

      const button = new Button(this, 514, y, `${row.cost} 金币`, 214, 0x2563eb, () => {
        this.economy.buyUpgrade(row.kind);
        this.scene.restart();
      });
      this.upgradeButtons[index] = button;
    });
  }

  private refresh(): void {
    const save = this.economy.save;
    this.levelText.setText(`第 ${save.level} / 30 关`);
    this.coinText.setText(`金币 ${save.coins}`);

    this.economy.getUpgradeRows().forEach((row, index) => {
      this.upgradeButtons[index].setText(`${row.cost} 金币`);
      this.upgradeButtons[index].setEnabled(row.canBuy);
    });
  }
}
