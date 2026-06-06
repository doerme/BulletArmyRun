import Phaser from 'phaser';
import { PLAYER_Y } from '../config/projection';
import type { ArmySystem } from './ArmySystem';
import type { FeedbackSystem } from './FeedbackSystem';
import type { GateActor } from './LevelSystem';

export class GateSystem {
  constructor(
    private readonly army: ArmySystem,
    private readonly feedback: FeedbackSystem
  ) {}

  update(gates: GateActor[]): void {
    gates.forEach((gate) => {
      if (gate.passed || !gate.group.visible) {
        return;
      }

      const closeToArmy = Math.abs(gate.group.y - PLAYER_Y) < 48;
      const insideGate = Math.abs(this.army.x - gate.config.x) < gate.config.width / 2;

      if (!closeToArmy || !insideGate) {
        return;
      }

      gate.passed = true;
      gate.group.setVisible(false);
      this.apply(gate);
    });
  }

  private apply(gate: GateActor): void {
    const { kind, value } = gate.config;
    const before = this.army.count;
    let color = '#93c5fd';
    let label = gate.label.text;

    if (kind === 'add') {
      this.army.add(value);
    } else if (kind === 'multiply') {
      this.army.multiply(value);
    } else if (kind === 'subtract') {
      this.army.damageArmy(value);
      color = '#fecaca';
    } else if (kind === 'divide') {
      this.army.divide(value);
      color = '#fecaca';
    } else if (kind === 'damage') {
      this.army.buffDamage(value);
      label = '火力提升';
    } else if (kind === 'fireRate') {
      this.army.buffFireRate(value);
      label = '射速提升';
    }

    const delta = this.army.count - before;
    const text = kind === 'damage' || kind === 'fireRate' ? label : delta >= 0 ? `+${delta}` : `${delta}`;
    this.feedback.floatingText(this.army.x, PLAYER_Y - 170, text, color);
  }
}
