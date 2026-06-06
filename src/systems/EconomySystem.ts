import Phaser from 'phaser';
import { getUpgradeCost, upgradeDefinitions } from '../data/upgrades';
import type { SaveData, UpgradeKind } from '../types/game';

const STORAGE_KEY = 'bullet-army-run-save-v1';

const defaultUpgrades: SaveData['upgrades'] = {
  startCount: 0,
  damage: 0,
  fireRate: 0,
  health: 0
};

export class EconomySystem {
  private data: SaveData;

  constructor() {
    this.data = EconomySystem.load();
  }

  static load(): SaveData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (!raw) {
        return { level: 1, coins: 0, upgrades: { ...defaultUpgrades } };
      }

      const parsed = JSON.parse(raw) as Partial<SaveData>;

      return {
        level: Phaser.Math.Clamp(parsed.level ?? 1, 1, 30),
        coins: Math.max(0, parsed.coins ?? 0),
        upgrades: {
          ...defaultUpgrades,
          ...(parsed.upgrades ?? {})
        }
      };
    } catch {
      return { level: 1, coins: 0, upgrades: { ...defaultUpgrades } };
    }
  }

  get save(): SaveData {
    return {
      level: this.data.level,
      coins: this.data.coins,
      upgrades: { ...this.data.upgrades }
    };
  }

  addCoins(amount: number): void {
    this.data.coins = Math.max(0, this.data.coins + Math.floor(amount));
    this.persist();
  }

  completeLevel(level: number, coinsEarned: number): void {
    this.data.coins += Math.floor(coinsEarned);

    if (level >= this.data.level) {
      this.data.level = Phaser.Math.Clamp(level + 1, 1, 30);
    }

    this.persist();
  }

  buyUpgrade(kind: UpgradeKind): boolean {
    const currentLevel = this.data.upgrades[kind];
    const cost = getUpgradeCost(kind, currentLevel);

    if (this.data.coins < cost) {
      return false;
    }

    this.data.coins -= cost;
    this.data.upgrades[kind] = currentLevel + 1;
    this.persist();
    return true;
  }

  getStartCountBonus(): number {
    return this.data.upgrades.startCount * 2;
  }

  getDamageMultiplier(): number {
    return 1 + this.data.upgrades.damage * 0.05;
  }

  getFireRateMultiplier(): number {
    return 1 + this.data.upgrades.fireRate * 0.04;
  }

  getHealthMultiplier(): number {
    return 1 + this.data.upgrades.health * 0.05;
  }

  getUpgradeRows(): Array<{ kind: UpgradeKind; label: string; level: number; cost: number; value: string; canBuy: boolean }> {
    return upgradeDefinitions.map((definition) => {
      const level = this.data.upgrades[definition.kind];

      return {
        kind: definition.kind,
        label: definition.label,
        level,
        cost: getUpgradeCost(definition.kind, level),
        value: `+${level * definition.valuePerLevel}${definition.suffix}`,
        canBuy: this.data.coins >= getUpgradeCost(definition.kind, level)
      };
    });
  }

  private persist(): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }
}
