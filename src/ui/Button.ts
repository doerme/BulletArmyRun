import Phaser from 'phaser';

export class Button {
  readonly group: Phaser.GameObjects.Container;
  private readonly background: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    width: number,
    color: number,
    onClick: () => void
  ) {
    this.group = scene.add.container(x, y).setDepth(100);
    this.background = scene.add
      .rectangle(0, 0, width, 76, color, 1)
      .setStrokeStyle(4, 0xffffff, 0.3)
      .setInteractive({ useHandCursor: true });
    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.group.add([this.background, this.label]);
    this.background.on('pointerdown', () => {
      scene.tweens.add({ targets: this.group, scale: 0.95, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
      onClick();
    });
  }

  setText(text: string): void {
    this.label.setText(text);
  }

  setEnabled(enabled: boolean): void {
    this.background.setFillStyle(enabled ? 0x2563eb : 0x475569, 1);
    this.background.setInteractive(enabled ? { useHandCursor: true } : false);
    this.group.setAlpha(enabled ? 1 : 0.55);
  }

  destroy(): void {
    this.group.destroy();
  }
}
