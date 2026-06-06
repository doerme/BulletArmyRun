import Phaser from 'phaser';

const ROAD_LEFT = 105;
const ROAD_RIGHT = 645;

export class InputSystem {
  targetX = 375;
  private dragging = false;

  constructor(private readonly scene: Phaser.Scene) {
    scene.input.on('pointerdown', this.handlePointerDown, this);
    scene.input.on('pointermove', this.handlePointerMove, this);
    scene.input.on('pointerup', this.handlePointerUp, this);
    scene.input.on('pointerupoutside', this.handlePointerUp, this);
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.handlePointerDown, this);
    this.scene.input.off('pointermove', this.handlePointerMove, this);
    this.scene.input.off('pointerup', this.handlePointerUp, this);
    this.scene.input.off('pointerupoutside', this.handlePointerUp, this);
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.dragging = true;
    this.targetX = Phaser.Math.Clamp(pointer.x, ROAD_LEFT, ROAD_RIGHT);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.dragging) {
      return;
    }

    this.targetX = Phaser.Math.Clamp(pointer.x, ROAD_LEFT, ROAD_RIGHT);
  }

  private handlePointerUp(): void {
    this.dragging = false;
  }
}
