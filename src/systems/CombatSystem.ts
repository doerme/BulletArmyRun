import Phaser from 'phaser';
import type { ArmySystem } from './ArmySystem';
import type { FeedbackSystem } from './FeedbackSystem';
import type { EnemyActor, LevelSystem } from './LevelSystem';

interface BulletActor {
  shape: Phaser.GameObjects.Image;
  target: EnemyActor | null;
  damage: number;
  active: boolean;
}

const BULLET_POOL_SIZE = 90;

export class CombatSystem {
  kills = 0;
  coinsFromKills = 0;
  private fireCharge = 0;
  private readonly bullets: BulletActor[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly army: ArmySystem,
    private readonly level: LevelSystem,
    private readonly feedback: FeedbackSystem
  ) {
    for (let i = 0; i < BULLET_POOL_SIZE; i += 1) {
      const shape = scene.add.image(-100, -100, 'bullet').setDepth(42).setVisible(false).setScale(0.7);
      this.bullets.push({ shape, target: null, damage: 0, active: false });
    }
  }

  update(delta: number): void {
    if (this.army.count <= 0) {
      return;
    }

    this.handleEnemyContact(delta);
    this.fireCharge += (delta / 1000) * this.army.fireRate;

    while (this.fireCharge >= 1) {
      this.fireCharge -= 1;
      this.fireVolley();
    }

    this.updateBullets(delta);
  }

  destroy(): void {
    this.bullets.forEach((bullet) => bullet.shape.destroy());
  }

  private fireVolley(): void {
    const target = this.findTarget();

    if (!target) {
      return;
    }

    const shooters = this.army.getShooters();
    const bulletDamage = this.army.getVolleyPower(shooters.length);

    shooters.forEach((shooter) => {
      const bullet = this.bullets.find((item) => !item.active);

      if (!bullet) {
        return;
      }

      bullet.active = true;
      bullet.target = target;
      bullet.damage = bulletDamage;
      bullet.shape.setPosition(shooter.x, shooter.y).setVisible(true).setAlpha(1);
    });
  }

  private updateBullets(delta: number): void {
    const speed = 960;
    const dt = delta / 1000;

    this.bullets.forEach((bullet) => {
      if (!bullet.active || !bullet.target || !bullet.target.alive) {
        this.deactivateBullet(bullet);
        return;
      }

      const targetX = bullet.target.group.x;
      const targetY = bullet.target.group.y;
      const dx = targetX - bullet.shape.x;
      const dy = targetY - bullet.shape.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 22) {
        this.hitTarget(bullet, bullet.target);
        return;
      }

      bullet.shape.x += (dx / distance) * speed * dt;
      bullet.shape.y += (dy / distance) * speed * dt;
      bullet.shape.rotation = Math.atan2(dy, dx);

      if (bullet.shape.y < -80 || bullet.shape.y > 1400) {
        this.deactivateBullet(bullet);
      }
    });
  }

  private hitTarget(bullet: BulletActor, target: EnemyActor): void {
    const died = this.level.markEnemyHit(target, bullet.damage);
    this.deactivateBullet(bullet);

    if (!died) {
      return;
    }

    this.kills += 1;
    this.coinsFromKills += target.config.reward;
    this.feedback.burst(target.group.x, target.group.y, target.config.kind === 'boss' ? 0xef4444 : 0xfacc15, target.config.kind === 'boss' ? 28 : 10);
    this.feedback.floatingText(target.group.x, target.group.y - 45, `+${target.config.reward}`, '#fde68a');

    if (target.config.kind === 'boss') {
      this.feedback.shake(260, 0.012);
    }
  }

  private findTarget(): EnemyActor | null {
    const enemies = this.level.getActiveEnemies();

    if (enemies.length === 0) {
      return null;
    }

    return enemies.sort((a, b) => b.group.y - a.group.y)[0];
  }

  private handleEnemyContact(delta: number): void {
    const enemies = this.level.getActiveEnemies();

    enemies.forEach((enemy) => {
      enemy.attackCooldown -= delta;

      const attackRange = enemy.config.kind === 'boss' ? 760 : enemy.config.kind === 'turret' ? 620 : 90;
      const distance = Math.hypot(enemy.group.x - this.army.x, enemy.group.y - this.army.y);

      if (distance > attackRange || enemy.attackCooldown > 0) {
        return;
      }

      const damage = enemy.config.kind === 'boss' ? enemy.config.damage : enemy.config.kind === 'turret' ? enemy.config.damage : Math.max(1, enemy.config.damage * 0.7);
      const loss = this.army.damageArmy(damage);
      enemy.attackCooldown = enemy.config.kind === 'boss' ? 850 : enemy.config.kind === 'turret' ? 1100 : 650;

      if (loss > 0) {
        this.feedback.floatingText(this.army.x, this.army.y - 135, `-${loss}`, '#fecaca');
      }
    });
  }

  private deactivateBullet(bullet: BulletActor): void {
    bullet.active = false;
    bullet.target = null;
    bullet.shape.setVisible(false);
  }
}
