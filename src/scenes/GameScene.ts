import Phaser from 'phaser';
import { generateLevel } from '../data/levels';
import { ArmySystem } from '../systems/ArmySystem';
import { CombatSystem } from '../systems/CombatSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { FeedbackSystem } from '../systems/FeedbackSystem';
import { GateSystem } from '../systems/GateSystem';
import { InputSystem } from '../systems/InputSystem';
import { LevelSystem } from '../systems/LevelSystem';
import type { LevelConfig } from '../types/game';

interface GameSceneData {
  level?: number;
}

export class GameScene extends Phaser.Scene {
  private levelNumber = 1;
  private levelConfig!: LevelConfig;
  private economy!: EconomySystem;
  private feedback!: FeedbackSystem;
  private inputSystem!: InputSystem;
  private army!: ArmySystem;
  private levelSystem!: LevelSystem;
  private gateSystem!: GateSystem;
  private combatSystem!: CombatSystem;
  private levelText!: Phaser.GameObjects.Text;
  private countText!: Phaser.GameObjects.Text;
  private progressFill!: Phaser.GameObjects.Rectangle;
  private state: 'running' | 'ending' = 'running';

  constructor() {
    super('GameScene');
  }

  init(data: GameSceneData): void {
    this.levelNumber = Phaser.Math.Clamp(data.level ?? 1, 1, 30);
    this.state = 'running';
  }

  create(): void {
    this.state = 'running';
    this.economy = new EconomySystem();
    const save = this.economy.save;
    this.levelConfig = generateLevel(this.levelNumber);
    const startCount = this.levelConfig.startCount + this.economy.getStartCountBonus();

    this.feedback = new FeedbackSystem(this);
    this.levelSystem = new LevelSystem(this, this.levelConfig);
    this.inputSystem = new InputSystem(this);
    this.army = new ArmySystem(this, startCount, {
      damage: this.economy.getDamageMultiplier(),
      fireRate: this.economy.getFireRateMultiplier(),
      healthMultiplier: this.economy.getHealthMultiplier()
    });
    this.gateSystem = new GateSystem(this.army, this.feedback);
    this.combatSystem = new CombatSystem(this, this.army, this.levelSystem, this.feedback);
    this.createHud(save.coins);
  }

  update(_time: number, delta: number): void {
    if (this.state !== 'running') {
      return;
    }

    this.levelSystem.update(delta);
    this.army.update(this.inputSystem.targetX, delta);
    this.gateSystem.update(this.levelSystem.gates);
    this.combatSystem.update(delta);
    this.updateHud();
    this.checkEndState();
  }

  private createHud(coins: number): void {
    const hud = this.add.graphics().setDepth(90);
    hud.fillStyle(0x0f172a, 0.72);
    hud.fillRoundedRect(28, 28, 694, 118, 8);
    hud.fillStyle(0x334155, 1);
    hud.fillRoundedRect(190, 106, 370, 18, 8);

    this.progressFill = this.add.rectangle(194, 115, 1, 12, 0x38bdf8, 1).setOrigin(0, 0.5).setDepth(92);
    this.levelText = this.add
      .text(54, 62, `第 ${this.levelNumber} 关`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '30px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setDepth(93);
    this.countText = this.add
      .text(54, 100, '', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '24px',
        color: '#bbf7d0',
        fontStyle: 'bold'
      })
      .setDepth(93);
    this.add
      .text(565, 78, `金币 ${coins}`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '24px',
        color: '#fde68a',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(93);
  }

  private updateHud(): void {
    const progress = this.levelSystem.bossFight ? 1 : Phaser.Math.Clamp(this.levelSystem.progress / this.levelConfig.length, 0, 1);
    this.progressFill.width = 362 * progress;
    this.countText.setText(`军队 ${this.army.count}  ·  击破 ${this.combatSystem.kills}`);

    if (this.levelSystem.bossFight) {
      this.levelText.setText(`第 ${this.levelNumber} 关 · BOSS`);
    }
  }

  private checkEndState(): void {
    if (this.army.count <= 0) {
      this.finish(false);
      return;
    }

    if (!this.levelSystem.boss.alive) {
      this.finish(true);
    }
  }

  private finish(victory: boolean): void {
    if (this.state === 'ending') {
      return;
    }

    this.state = 'ending';

    if (victory) {
      this.feedback.shake(300, 0.01);
    }

    const baseCoins = victory ? 100 + this.levelNumber * 20 : Math.floor((100 + this.levelNumber * 20) * 0.25);
    const coinsEarned = baseCoins + this.combatSystem.coinsFromKills;

    if (victory) {
      this.economy.completeLevel(this.levelNumber, coinsEarned);
    } else {
      this.economy.addCoins(coinsEarned);
    }

    this.time.delayedCall(victory ? 700 : 420, () => {
      this.cleanupSystems();
      this.scene.start('ResultScene', {
        victory,
        level: this.levelNumber,
        coinsEarned,
        kills: this.combatSystem.kills,
        armyRemaining: this.army.count
      });
    });
  }

  private cleanupSystems(): void {
    this.inputSystem?.destroy();
    this.combatSystem?.destroy();
  }
}
