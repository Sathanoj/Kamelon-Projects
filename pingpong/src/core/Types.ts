// src/core/Types.ts — Tipos compartilhados do jogo

/** Vetor 2D genérico */
export interface Vec2 {
  x: number;
  y: number;
}

/** Dimensões de retângulo */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Telas/estados do jogo */
export type Screen = 'MENU' | 'PLAYING' | 'GAME_OVER';

/** Níveis de dificuldade da IA */
export type Difficulty = 'EASY' | 'MEDIUM' | 'IMPOSSIBLE';

/** Velocidades da bola configuráveis */
export type BallSpeed = 'SLOW' | 'NORMAL' | 'FAST';

/** Vencedor: 1 = jogador, 2 = IA, null = nenhum */
export type Winner = 1 | 2 | null;

/** Estado global do jogo (Model no MVC) */
export interface GameState {
  screen: Screen;
  difficulty: Difficulty;
  ballSpeed: BallSpeed;
  score: { p1: number; p2: number };
  winner: Winner;
}

/** Configuração de dificuldade (usada pelo AISystem) */
export interface DifficultyConfig {
  errorRate: number;       // 0 a 1 — probabilidade de erro
  reactionDelay: number;   // ms — atraso de reação
  paddleSpeedMult: number; // multiplicador de velocidade da raquete da IA
}

/** Configuração de velocidade da bola */
export interface BallSpeedConfig {
  SLOW: number;
  NORMAL: number;
  FAST: number;
}

/** Dimensões da arena e entidades */
export interface ArenaConfig {
  W: number;
  H: number;
  PADDLE_W: number;
  PADDLE_H: number;
  BALL_R: number;
}

/** Paleta de cores neon */
export interface NeonColors {
  P1: string;      // Jogador (ciano)
  P2: string;      // IA (magenta)
  BALL: string;    // Bola (amarelo)
  BG: string;      // Fundo (azul escuro)
  PARTICLE: string; // Partículas (branco/neon)
  TEXT: string;    // Texto (ciano)
}

/** Entidade base para renderização */
export interface Renderable {
  render(ctx: CanvasRenderingContext2D): void;
}

/** Entidade com posição e velocidade */
export interface PhysicsBody {
  pos: Vec2;
  vel: Vec2;
}