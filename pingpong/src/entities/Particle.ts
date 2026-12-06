// src/entities/Particle.ts — Partícula de colisão neon
import type { Vec2, Renderable } from '../core/Types';
import { NEON_COLORS, GAMEPLAY } from '../core/Config';

export class Particle implements Renderable {
  pos: Vec2;
  vel: Vec2;
  readonly r: number;
  readonly color: string;
  life: number;
  readonly maxLife: number;

  constructor(x: number, y: number, color: string = NEON_COLORS.PARTICLE) {
    this.pos = { x, y };
    this.r = 3 + Math.random() * 2; // 3-5px
    this.color = color;
    this.maxLife = GAMEPLAY.PARTICLE_LIFE;
    this.life = this.maxLife;

    // Velocidade radial aleatória
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 4; // 2-6 px/frame
    this.vel = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed
    };
  }

  /** Atualiza partícula - retorna true se ainda viva */
  update(dt: number): boolean {
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.life -= dt;
    return this.life > 0;
  }

  /** Render partícula com fade */
  render(ctx: CanvasRenderingContext2D): void {
    const alpha = this.life / this.maxLife;
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10 * alpha;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.r * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}