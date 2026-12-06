// src/systems/AISystem.ts — Sistema de IA com 3 níveis de dificuldade
import type { Difficulty } from '../core/Types';
import { Paddle } from '../entities/Paddle';
import { Ball } from '../entities/Ball';
import { DIFFICULTY, ARENA, GAMEPLAY } from '../core/Config';
import { calculateInterceptY, randomRange } from '../utils/MathUtils';

interface DifficultyConfigExt {
  errorRate: number;
  reactionDelay: number;
  paddleSpeedMult: number;
}

export class AISystem {
  private difficulty: Difficulty = 'MEDIUM';
  private reactionTimer: number = 0;
  private targetY: number = ARENA.H / 2;
  private hasError: boolean = false;
  private errorOffset: number = 0;

  /** Atualiza configuração de dificuldade */
  setDifficulty(d: Difficulty): void {
    this.difficulty = d;
  }

  /** Atualiza IA a cada frame */
  update(paddle: Paddle, ball: Ball, dt: number): void {
    const cfg = DIFFICULTY[this.difficulty] as DifficultyConfigExt;
    const aiSpeed = GAMEPLAY.PADDLE_SPEED * cfg.paddleSpeedMult;

    // Atualiza timer de reação
    this.reactionTimer -= dt;
    if (this.reactionTimer <= 0) {
      // Recalcula alvo
      this.calculateTarget(paddle, ball, cfg);
      this.reactionTimer = cfg.reactionDelay;
    }

    // Move raquete em direção ao alvo (com velocidade reduzida)
    paddle.moveTowards(this.targetY, dt, aiSpeed);
  }

  /** Calcula novo alvo Y para a raquete */
  private calculateTarget(paddle: Paddle, ball: Ball, cfg: typeof DIFFICULTY[keyof typeof DIFFICULTY]): void {
    // Só reage se bola vindo em direção à IA (vel.x > 0)
    if (ball.vel.x <= 0) {
      // Bola indo para longe - volta ao centro lentamente
      this.targetY = ARENA.H / 2;
      return;
    }

    // Calcula intercepção perfeita
    const perfectY = calculateInterceptY(
      ball.pos.x, ball.pos.y,
      ball.vel.x, ball.vel.y,
      paddle.pos.x + paddle.w, // X da face da raquete
      0, ARENA.H
    );

    // Aplica erro baseado na dificuldade
    this.hasError = Math.random() < cfg.errorRate;
    if (this.hasError) {
      // Erro: offset aleatório até metade da raquete
      this.errorOffset = randomRange(-paddle.h / 2, paddle.h / 2);
      this.targetY = perfectY + this.errorOffset;
    } else {
      this.errorOffset = 0;
      this.targetY = perfectY;
    }

    // Clamp para dentro da arena
    this.targetY = Math.max(paddle.h / 2, Math.min(ARENA.H - paddle.h / 2, this.targetY));
  }

  /** Reset da IA (nova partida) */
  reset(): void {
    this.reactionTimer = 0;
    this.targetY = ARENA.H / 2;
    this.hasError = false;
    this.errorOffset = 0;
  }

  /** Getters para debug/UI */
  get currentDifficulty(): Difficulty { return this.difficulty; }
  get currentTargetY(): number { return this.targetY; }
  get isErrorActive(): boolean { return this.hasError; }
}