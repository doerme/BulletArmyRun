import Phaser from 'phaser';
import type { EnemyConfig, EnemyKind, GateConfig, GateKind, LevelConfig } from '../types/game';

const themes: LevelConfig['theme'][] = ['harbor', 'desert', 'city'];

const positiveGate = (level: number, index: number): Pick<GateConfig, 'kind' | 'value'> => {
  if (level <= 3) {
    return index % 2 === 0 ? { kind: 'add', value: 8 + level * 2 } : { kind: 'multiply', value: 2 };
  }

  if (index % 4 === 0) {
    return { kind: 'damage', value: 35 };
  }

  if (index % 5 === 0) {
    return { kind: 'fireRate', value: 30 };
  }

  return index % 2 === 0 ? { kind: 'multiply', value: level > 12 ? 3 : 2 } : { kind: 'add', value: 12 + level * 2 };
};

const negativeGate = (level: number, index: number): Pick<GateConfig, 'kind' | 'value'> => {
  if (level < 8 || index % 2 === 0) {
    return { kind: 'subtract', value: 8 + Math.floor(level * 1.5) };
  }

  return { kind: 'divide', value: 2 };
};

const makeGate = (level: number, index: number, distance: number, x: number, positive: boolean): GateConfig => {
  const effect = positive ? positiveGate(level, index) : negativeGate(level, index);

  return {
    id: `level-${level}-gate-${index}-${positive ? 'good' : 'bad'}`,
    kind: effect.kind,
    value: effect.value,
    x,
    y: distance,
    width: 205
  };
};

const enemyStats = (level: number, kind: EnemyKind): Omit<EnemyConfig, 'id' | 'kind' | 'x' | 'y'> => {
  if (kind === 'shield') {
    return { hp: 28 + level * 5, damage: 3 + Math.floor(level / 3), reward: 10 + level * 2 };
  }

  if (kind === 'turret') {
    return { hp: 36 + level * 6, damage: 5 + Math.floor(level / 2), reward: 16 + level * 3 };
  }

  if (kind === 'barrier') {
    return { hp: 24 + level * 4, damage: 2, reward: 6 + level };
  }

  if (kind === 'boss') {
    return { hp: 200 + level * 40, damage: 9 + Math.floor(level * 1.5), reward: 70 + level * 8 };
  }

  return { hp: 8 + level * 2, damage: 2 + Math.floor(level / 4), reward: 5 + level };
};

const makeEnemy = (level: number, index: number, distance: number, x: number, kind: EnemyKind): EnemyConfig => {
  return {
    id: `level-${level}-enemy-${index}`,
    kind,
    x,
    y: distance,
    ...enemyStats(level, kind)
  };
};

export const generateLevel = (level: number): LevelConfig => {
  const capped = Phaser.Math.Clamp(level, 1, 30);
  const length = 3950 + capped * 135;
  const gates: GateConfig[] = [];
  const enemies: EnemyConfig[] = [];
  const gateRows = capped < 4 ? 5 : capped < 10 ? 6 : 7;

  for (let i = 0; i < gateRows; i += 1) {
    const distance = 420 + i * 470 + (i % 2) * 45;
    const positiveOnLeft = (capped + i) % 2 === 0;

    gates.push(makeGate(capped, i, distance, 235, positiveOnLeft));
    gates.push(makeGate(capped, i, distance, 515, !positiveOnLeft));
  }

  const enemyRows = capped < 4 ? 5 : capped < 8 ? 7 : 9;

  for (let i = 0; i < enemyRows; i += 1) {
    const distance = 650 + i * 390;
    const x = 175 + ((i * 137 + capped * 41) % 400);
    const kind: EnemyKind =
      capped >= 8 && i % 5 === 2 ? 'shield' : capped >= 4 && i % 4 === 1 ? 'turret' : i % 3 === 0 ? 'barrier' : 'grunt';

    enemies.push(makeEnemy(capped, i, distance, x, kind));
  }

  return {
    id: capped,
    length,
    theme: themes[Math.floor((capped - 1) / 10) % themes.length],
    startCount: 10,
    gates,
    enemies,
    boss: makeEnemy(capped, 999, length, 375, 'boss')
  };
};
