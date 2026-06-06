import type { UpgradeKind } from '../types/game';

export interface UpgradeDefinition {
  kind: UpgradeKind;
  label: string;
  baseCost: number;
  costStep: number;
  valuePerLevel: number;
  suffix: string;
}

export const upgradeDefinitions: UpgradeDefinition[] = [
  { kind: 'startCount', label: '初始人数', baseCost: 90, costStep: 55, valuePerLevel: 2, suffix: '人' },
  { kind: 'damage', label: '子弹伤害', baseCost: 110, costStep: 70, valuePerLevel: 5, suffix: '%' },
  { kind: 'fireRate', label: '射击频率', baseCost: 120, costStep: 75, valuePerLevel: 4, suffix: '%' },
  { kind: 'health', label: '小兵生命', baseCost: 100, costStep: 60, valuePerLevel: 5, suffix: '%' }
];

export const getUpgradeCost = (kind: UpgradeKind, level: number): number => {
  const definition = upgradeDefinitions.find((item) => item.kind === kind);

  if (!definition) {
    return 0;
  }

  return definition.baseCost + definition.costStep * level;
};
