// src/entities/Paddle.ts — Entidade Raquete
import type { Vec2, Renderable } from '../core/Types';
import { ARENA, NEON_COLORS, GAMEPLAY } from '../core/Config';
import { clamp } from '../utils/MathUtils';

export type PaddleSide = 'left' | 'right';

export class Paddle implements Renderable {
  pos: Vec2;
  vel: Vec2 = { x: 0, y: 0 };
  readonly w: number;
  readonly h: number;
  readonly color: string;
  readonly side: PaddleSide;
  readonly speed: number;

  constructor(side: PaddleSide) {
    this.side = side;
    this.w = ARENA.PADDLE_W;
    this.h = ARENA.PADDLE_H;
    this.speed = GAMEPLAY.PADDLE_SPEED;
    this.color = side === 'left' ? NEON_COLORS.P1 : NEON_COLORS.P2;

    // Posição inicial centralizada verticalmente
    const x = side === 'left' ? 20 : ARENA.W - 20 - this.w;
    const y = (ARENA.H - this.h) / 2;
    this.pos = { x, y };
  }

  /** Atualiza posição baseada na direção de input (-1, 0, 1) */
  update(dt: number, inputDir: number): void {
    this.vel.y = inputDir * this.speed;
    this.pos.y += this.vel.y * dt;

    // Clamp para não sair da arena
    this.pos.y = clamp(this.pos.y, 0, ARENA.H - this.h);
  }

  /** Move a raquete diretamente para um Y alvo (usado pela IA) */
  moveTowards(targetY: number, dt: number, customSpeed?: number): void {
    const centerY = this.pos.y + this.h / 2;
    const diff = targetY - centerY;
    const speed = customSpeed ?? this.speed;
    const maxMove = speed * dt;

    if (Math.abs(diff) > maxMove) {
      this.pos.y += Math.sign(diff) * maxMove;
    } else {
      this.pos.y = targetY - this.h / 2;
    }

    this.pos.y = clamp(this.pos.y, 0, ARENA.H - this.h);
  }

  /** Centro Y da raquete */
  get centerY(): number {
    return this.pos.y + this.h / 2;
  }

  /** Retângulo de colisão */
  get bounds(): { x: number; y: number; w: number; h: number } {
    return { x: this.pos.x, y: this.pos.y, w: this.w, h: this.h };
  }

  /** Render neon com glow */
  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();

    // Glow externo
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = this.color;

    // Corpo da raquete (retângulo arredondado simulado)
    const radius = 4;
    const { x, y, w, h } = this.bounds;

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();

    // Brilho interno (highlight)
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    ctx.restore();
  }

  /** Reset para posição inicial */
  reset(): void {
    this.pos.y = (ARENA.H - this.h) / 2;
    this.vel.y = 0;
  }
}