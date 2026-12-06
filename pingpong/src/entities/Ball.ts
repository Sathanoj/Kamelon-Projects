// src/entities/Ball.ts — Entidade Bola
import type { Vec2, Renderable } from '../core/Types';
import { ARENA, NEON_COLORS, BALL_SPEED, GAMEPLAY } from '../core/Config';
import { clamp, randomChoice } from '../utils/MathUtils';
import type { BallSpeed } from '../core/Types';

export class Ball implements Renderable {
  pos: Vec2 = { x: 0, y: 0 };
  vel: Vec2 = { x: 0, y: 0 };
  readonly r: number;
  readonly color: string;
  readonly trail: Array<{ x: number; y: number; alpha: number }> = [];
  private baseSpeed: number;

  constructor() {
    this.r = ARENA.BALL_R;
    this.color = NEON_COLORS.BALL;
    this.baseSpeed = BALL_SPEED.NORMAL;
    this.reset();
  }

  /** Define velocidade base (configurável no menu) */
  setSpeed(speed: BallSpeed): void {
    this.baseSpeed = BALL_SPEED[speed];
    // Reaplica direção mantendo magnitude
    const mag = Math.hypot(this.vel.x, this.vel.y);
    if (mag > 0) {
      this.vel.x = (this.vel.x / mag) * this.baseSpeed;
      this.vel.y = (this.vel.y / mag) * this.baseSpeed;
    }
  }

  /** Reseta bola para o centro com direção aleatória */
  reset(direction?: 1 | -1): void {
    this.pos = { x: ARENA.W / 2, y: ARENA.H / 2 };
    this.trail.length = 0;

    // Direção: para quem sofreu o último gol (ou aleatória no início)
    const dirX = direction ?? randomChoice([-1, 1]);
    // Ângulo leve aleatório
    const angle = randomChoice([-0.3, -0.15, 0, 0.15, 0.3]);
    this.vel = {
      x: dirX * this.baseSpeed,
      y: angle * this.baseSpeed
    };
  }

  /** Atualiza posição e trail */
  update(dt: number): void {
    // Adiciona posição atual ao trail
    this.trail.unshift({ x: this.pos.x, y: this.pos.y, alpha: 1 });
    // Mantém trail limitado
    if (this.trail.length > 10) this.trail.pop();

    // Move bola
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;

    // Fade do trail
    for (const p of this.trail) p.alpha *= 0.85;
  }

  /** Atualiza apenas o trail (para uso quando posição já foi setada externamente) */
  updateTrailOnly(_dt: number): void {
    this.trail.unshift({ x: this.pos.x, y: this.pos.y, alpha: 1 });
    if (this.trail.length > 10) this.trail.pop();
    for (const p of this.trail) p.alpha *= 0.85;
  }

  /** Inverte X e aplica ângulo baseado em onde bateu na raquete */
  bouncePaddle(paddleCenterY: number, paddleHeight: number): void {
    this.vel.x *= -1;

    // Calcula offset relativo ao centro da raquete (-0.5 a 0.5)
    const relativeIntersect = (paddleCenterY - this.pos.y) / (paddleHeight / 2);
    const clamped = clamp(relativeIntersect, -1, 1);

    // Aplica ângulo
    this.vel.y = clamped * this.baseSpeed * GAMEPLAY.ANGLE_FACTOR;

    // Normaliza para manter velocidade constante
    const mag = Math.hypot(this.vel.x, this.vel.y);
    this.vel.x = (this.vel.x / mag) * this.baseSpeed;
    this.vel.y = (this.vel.y / mag) * this.baseSpeed;
  }

  /** Inverte Y (colisão com parede superior/inferior) */
  bounceWall(): void {
    this.vel.y *= -1;
    // Corrige posição para não ficar presa na parede
    if (this.pos.y < this.r) this.pos.y = this.r;
    if (this.pos.y > ARENA.H - this.r) this.pos.y = ARENA.H - this.r;
  }

  /** Verifica se passou da raquete esquerda (ponto IA) */
  checkLeftGoal(): boolean {
    return this.pos.x - this.r < 0;
  }

  /** Verifica se passou da raquete direita (ponto jogador) */
  checkRightGoal(): boolean {
    return this.pos.x + this.r > ARENA.W;
  }

  /** Render bola + trail neon */
  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();

    // Trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      if (!p) continue;
      const size = this.r * (0.5 + 0.5 * p.alpha);
      ctx.globalAlpha = p.alpha * 0.6;
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 15 * p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bola principal
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.r, 0, Math.PI * 2);
    ctx.fill();

    // Brilho central
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(this.pos.x - 1, this.pos.y - 1, this.r * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}