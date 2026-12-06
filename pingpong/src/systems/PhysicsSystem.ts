// src/systems/PhysicsSystem.ts — Sistema de física (movimento, colisão, pontuação)
import { GameModel } from '../core/Game';
import { Paddle } from '../entities/Paddle';
import { Ball } from '../entities/Ball';
import { Particle } from '../entities/Particle';
import { ARENA, GAMEPLAY, AUDIO } from '../core/Config';
// import { circleRectCollide } from '../utils/MathUtils'; // Não usado atualmente (colisão preditiva)
import { Audio } from '../utils/Audio';

/** Resultado da atualização de física */
export interface PhysicsResult {
  /** Ponto marcado: 1 = jogador, 2 = IA, null = nenhum */
  scored: 1 | 2 | null;
  /** Tipo de colisão para áudio: 'paddle' | 'wall' | 'score' | null */
  hitType: 'paddle' | 'wall' | 'score' | null;
  /** Partículas geradas */
  particles: Particle[];
}

export class PhysicsSystem {
  private model: GameModel;
  private audio: Audio;

  constructor(model: GameModel, audio: Audio) {
    this.model = model;
    this.audio = audio;
  }

  /** Atualiza física da bola - retorna eventos ocorridos */
  update(ball: Ball, paddle1: Paddle, paddle2: Paddle, dt: number): PhysicsResult {
    const particles: Particle[] = [];
    let hitType: 'paddle' | 'wall' | 'score' | null = null;
    let scored: 1 | 2 | null = null;

    // --- Colisão com paredes superior/inferior (prevê posição futura) ---
    const nextY = ball.pos.y + ball.vel.y * dt;
    if (nextY - ball.r <= 0) {
      ball.pos.y = ball.r;
      ball.bounceWall();
      hitType = 'wall';
      particles.push(...this.createParticles(ball.pos.x, ball.r, '#ffff00'));
    } else if (nextY + ball.r >= ARENA.H) {
      ball.pos.y = ARENA.H - ball.r;
      ball.bounceWall();
      hitType = 'wall';
      particles.push(...this.createParticles(ball.pos.x, ARENA.H - ball.r, '#ffff00'));
    }

    // --- Colisão com raquetes (prevê posição futura para evitar tunneling) ---
    const nextX = ball.pos.x + ball.vel.x * dt;

    // Raquete do jogador (esquerda) - bola vindo da direita (vel.x < 0)
    if (ball.vel.x < 0) {
      const paddleRightEdge = paddle1.bounds.x + paddle1.bounds.w;
      // Bola vai cruzar a borda direita da raquete neste frame?
      if (ball.pos.x - ball.r > paddleRightEdge && nextX - ball.r <= paddleRightEdge) {
        // Verifica se Y está dentro da raquete
        if (nextY + ball.r >= paddle1.bounds.y && nextY - ball.r <= paddle1.bounds.y + paddle1.bounds.h) {
          ball.pos.x = paddleRightEdge + ball.r;
          ball.pos.y = nextY;
          ball.bouncePaddle(paddle1.centerY, paddle1.h);
          hitType = 'paddle';
          particles.push(...this.createParticles(ball.pos.x, ball.pos.y, '#00ffff'));
        }
      }
    }

    // Raquete da IA (direita) - bola vindo da esquerda (vel.x > 0)
    if (ball.vel.x > 0) {
      const paddleLeftEdge = paddle2.bounds.x;
      // Bola vai cruzar a borda esquerda da raquete neste frame?
      if (ball.pos.x + ball.r < paddleLeftEdge && nextX + ball.r >= paddleLeftEdge) {
        // Verifica se Y está dentro da raquete
        if (nextY + ball.r >= paddle2.bounds.y && nextY - ball.r <= paddle2.bounds.y + paddle2.bounds.h) {
          ball.pos.x = paddleLeftEdge - ball.r;
          ball.pos.y = nextY;
          ball.bouncePaddle(paddle2.centerY, paddle2.h);
          hitType = 'paddle';
          particles.push(...this.createParticles(ball.pos.x, ball.pos.y, '#ff00ff'));
        }
      }
    }

    // --- Move bola (aplica posição final se não colidiu) ---
    if (hitType !== 'paddle') {
      ball.pos.x = nextX;
      ball.pos.y = nextY;
    }
    ball.updateTrailOnly(dt); // Atualiza só o trail, sem mover novamente

    // --- Verifica gols (após movimento final) ---
    if (ball.checkLeftGoal()) {
      scored = this.model.registerPoint(2); // Ponto da IA
      hitType = 'score';
      particles.push(...this.createParticles(0, ball.pos.y, '#ff00ff', 16));
    } else if (ball.checkRightGoal()) {
      scored = this.model.registerPoint(1); // Ponto do jogador
      hitType = 'score';
      particles.push(...this.createParticles(ARENA.W, ball.pos.y, '#00ffff', 16));
    }

    // Toca som se houve colisão
    if (hitType) {
      this.playHitSound(hitType);
    }

    return { scored, hitType, particles };
  }

  /** Cria partículas de colisão */
  private createParticles(x: number, y: number, color: string, count?: number): Particle[] {
    const num = count ?? GAMEPLAY.PARTICLE_COUNT;
    const particles: Particle[] = [];
    for (let i = 0; i < num; i++) {
      particles.push(new Particle(x, y, color));
    }
    return particles;
  }

  /** Toca som baseado no tipo de colisão */
  private playHitSound(type: 'paddle' | 'wall' | 'score'): void {
    switch (type) {
      case 'paddle':
        this.audio.playBeep(AUDIO.PADDLE_HIT, AUDIO.DURATION, 'square');
        break;
      case 'wall':
        this.audio.playBeep(AUDIO.WALL_HIT, AUDIO.DURATION, 'triangle');
        break;
      case 'score':
        this.audio.playBeep(AUDIO.SCORE, AUDIO.DURATION * 1.5, 'sawtooth');
        break;
    }
  }

  /** Reseta bola após gol */
  resetBall(ball: Ball, scorer: 1 | 2): void {
    // Direção: para quem sofreu o gol
    ball.reset(scorer === 1 ? -1 : 1);
  }
}