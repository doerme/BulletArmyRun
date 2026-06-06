export type GateKind = 'add' | 'multiply' | 'subtract' | 'divide' | 'fireRate' | 'damage';

export type EnemyKind = 'grunt' | 'shield' | 'turret' | 'boss' | 'barrier';

export type UpgradeKind = 'startCount' | 'damage' | 'fireRate' | 'health';

export interface GateConfig {
  id: string;
  kind: GateKind;
  value: number;
  x: number;
  y: number;
  width: number;
}

export interface EnemyConfig {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  damage: number;
  reward: number;
}

export interface LevelConfig {
  id: number;
  length: number;
  theme: 'harbor' | 'desert' | 'city';
  startCount: number;
  gates: GateConfig[];
  enemies: EnemyConfig[];
  boss: EnemyConfig;
}

export interface SaveData {
  level: number;
  coins: number;
  upgrades: Record<UpgradeKind, number>;
}

export interface ResultData {
  victory: boolean;
  level: number;
  coinsEarned: number;
  kills: number;
  armyRemaining: number;
}
