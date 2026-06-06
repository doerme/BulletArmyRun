import Phaser from 'phaser';

export const DESIGN_CENTER_X = 375;
export const PLAYER_Y = 1045;
export const HORIZON_Y = 178;
export const MIN_DEPTH_SCALE = 0.55;
export const DEPTH_SCALE_RATE = 0.00013;
export const DEPTH_Y_SCALE = 0.68;
export const ROAD_LEFT = 105;
export const ROAD_RIGHT = 645;

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
}

export const getDepthScale = (depth: number): number => {
  return Phaser.Math.Clamp(1 - Math.max(0, depth) * DEPTH_SCALE_RATE, MIN_DEPTH_SCALE, 1.1);
};

export const projectWorld = (worldX: number, distance: number, progress: number): ProjectedPoint => {
  const depth = distance - progress;
  const scale = getDepthScale(depth);
  const x = DESIGN_CENTER_X + (worldX - DESIGN_CENTER_X) * scale;
  const y = Phaser.Math.Clamp(PLAYER_Y - depth * DEPTH_Y_SCALE, HORIZON_Y - 80, 1460);

  return { x, y, scale, depth };
};

export const projectAtDepth = (worldX: number, depth: number): ProjectedPoint => {
  const scale = getDepthScale(depth);
  const x = DESIGN_CENTER_X + (worldX - DESIGN_CENTER_X) * scale;
  const y = Phaser.Math.Clamp(PLAYER_Y - depth * DEPTH_Y_SCALE, HORIZON_Y - 80, 1460);

  return { x, y, scale, depth };
};
