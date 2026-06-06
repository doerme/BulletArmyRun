import Phaser from 'phaser';

export class FeedbackSystem {
  constructor(private readonly scene: Phaser.Scene) {}

  floatingText(x: number, y: number, label: string, color = '#ffffff'): void {
    const text = this.scene.add
      .text(x, y, label, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '38px',
        color,
        fontStyle: 'bold',
        stroke: '#0b1020',
        strokeThickness: 6
      })
      .setOrigin(0.5)
      .setDepth(80);

    this.scene.tweens.add({
      targets: text,
      y: y - 70,
      alpha: 0,
      scale: 1.25,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy()
    });
  }

  burst(x: number, y: number, color = 0xf97316, count = 12): void {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const particle = this.scene.add.circle(x, y, Phaser.Math.Between(4, 8), color, 1).setDepth(60);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * Phaser.Math.Between(42, 92),
        y: y + Math.sin(angle) * Phaser.Math.Between(42, 92),
        alpha: 0,
        scale: 0.25,
        duration: 430,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  shake(duration = 110, intensity = 0.006): void {
    this.scene.cameras.main.shake(duration, intensity);
  }
}
