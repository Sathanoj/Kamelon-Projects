// src/core/Game.ts — Model + Loop completo com Systems (MVC)
import type { GameState, Screen, Difficulty, BallSpeed, Winner } from './Types';
import { WIN_SCORE } from './Config';
import { InputSystem } from '../systems/InputSystem';
import { PhysicsSystem } from '../systems/PhysicsSystem';
import { AISystem } from '../systems/AISystem';
import { ParticleSystem } from '../systems/ParticleSystem';
import { Paddle } from '../entities/Paddle';
import { Ball } from '../entities/Ball';
import { Audio } from '../utils/Audio';
import { drawArena, clearScreen, neonText, neonTextLeft } from '../utils/CanvasUtils';
import { ARENA, NEON_COLORS, GAMEPLAY } from './Config';

/** Estado inicial do jogo */
export const INITIAL_STATE: GameState = {
  screen: 'MENU',
  difficulty: 'MEDIUM',
  ballSpeed: 'NORMAL',
  score: { p1: 0, p2: 0 },
  winner: null
};

/** Classe principal do Model — gerencia estado e transições */
export class GameModel {
  state: GameState;

  constructor() {
    this.state = { ...INITIAL_STATE };
  }

  /** Inicia nova partida com configurações atuais */
  startGame(): void {
    this.state = {
      ...this.state,
      screen: 'PLAYING',
      score: { p1: 0, p2: 0 },
      winner: null
    };
  }

  /** Retorna ao menu mantendo seleções de dificuldade/velocidade */
  returnToMenu(): void {
    this.state = {
      ...this.state,
      screen: 'MENU',
      winner: null
    };
  }

  /** Registra ponto e checa vitória */
  registerPoint(player: 1 | 2): Winner {
    if (player === 1) {
      this.state.score.p1++;
      if (this.state.score.p1 >= WIN_SCORE) {
        this.state.winner = 1;
        this.state.screen = 'GAME_OVER';
        return 1;
      }
    } else {
      this.state.score.p2++;
      if (this.state.score.p2 >= WIN_SCORE) {
        this.state.winner = 2;
        this.state.screen = 'GAME_OVER';
        return 2;
      }
    }
    return null;
  }

  /** Atualiza configurações selecionadas no menu */
  setDifficulty(d: Difficulty): void {
    this.state.difficulty = d;
  }

  setBallSpeed(s: BallSpeed): void {
    this.state.ballSpeed = s;
  }

  /** Getters de conveniência */
  get screen(): Screen { return this.state.screen; }
  get difficulty(): Difficulty { return this.state.difficulty; }
  get ballSpeed(): BallSpeed { return this.state.ballSpeed; }
  get score() { return this.state.score; }
  get winner(): Winner { return this.state.winner; }
  isPlaying(): boolean { return this.state.screen === 'PLAYING'; }
  isMenu(): boolean { return this.state.screen === 'MENU'; }
  isGameOver(): boolean { return this.state.screen === 'GAME_OVER'; }
}

/** View (Render) — separada para seguir MVC */
export class GameView {
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not supported');
    this.ctx = ctx;
  }

  get context(): CanvasRenderingContext2D { return this.ctx; }

  /** Render completo baseado no estado */
  render(model: GameModel, paddle1: Paddle, paddle2: Paddle, ball: Ball, particles: ParticleSystem, menuSelection: 0 | 1 = 0, mouse: { x: number; y: number; clicked: boolean } = { x: 0, y: 0, clicked: false }): void {
    const ctx = this.ctx;

    // Limpa tela
    clearScreen(ctx, ARENA.W, ARENA.H);

    if (model.isMenu()) {
      this.renderMenu(model, menuSelection, mouse);
    } else if (model.isPlaying()) {
      this.renderGame(model, paddle1, paddle2, ball, particles);
    } else if (model.isGameOver()) {
      this.renderGameOver(model, mouse);
    }
  }

  /** Renderiza tela de jogo */
  private renderGame(model: GameModel, paddle1: Paddle, paddle2: Paddle, ball: Ball, particles: ParticleSystem): void {
    const ctx = this.ctx;

    // Arena (fundo + linha central)
    drawArena(ctx, ARENA.W, ARENA.H);

    // Entidades
    paddle1.render(ctx);
    paddle2.render(ctx);
    ball.render(ctx);

    // Partículas
    particles.render(ctx);

    // HUD - Placar
    this.renderHUD(model);
  }

  /** Renderiza HUD (placar) */
  private renderHUD(model: GameModel): void {
    const ctx = this.ctx;
    const { p1, p2 } = model.score;

    // Placar central
    neonText(ctx, `${p1}  -  ${p2}`, ARENA.W / 2, 60, 'bold 48px system-ui', NEON_COLORS.TEXT, 20);

    // Labels pequenos
    neonTextLeft(ctx, 'PLAYER', 40, 30, '14px system-ui', NEON_COLORS.P1, 10);
    neonText(ctx, 'AI', ARENA.W - 40, 30, '14px system-ui', NEON_COLORS.P2, 10);

    // Indicador de velocidade da bola
    const speedLabel = model.ballSpeed === 'SLOW' ? 'LENTA' : model.ballSpeed === 'FAST' ? 'RÁPIDA' : 'NORMAL';
    neonText(ctx, `Bola: ${speedLabel}`, ARENA.W / 2, ARENA.H - 25, '12px system-ui', NEON_COLORS.TEXT, 8);

    // Indicador de dificuldade
    const diffLabel = model.difficulty === 'EASY' ? 'FÁCIL' : model.difficulty === 'IMPOSSIBLE' ? 'IMPOSSÍVEL' : 'MÉDIO';
    neonText(ctx, `IA: ${diffLabel}`, ARENA.W / 2, ARENA.H - 10, '11px system-ui', NEON_COLORS.TEXT, 6);
  }

  /** Renderiza Menu */
  private renderMenu(model: GameModel, menuSelection: 0 | 1, mouse: { x: number; y: number; clicked: boolean }): void {
    const ctx = this.ctx;
    const cx = ARENA.W / 2;

    // Título
    neonText(ctx, 'PONG', cx, 120, 'bold 72px system-ui', NEON_COLORS.P1, 30);
    neonText(ctx, 'NEON ARCADE', cx, 180, '20px system-ui', NEON_COLORS.TEXT, 10);

    // Opções de dificuldade (selecionada = 0)
    this.renderMenuOption('DIFICULDADE', cx, 260, model.difficulty, menuSelection === 0);

    // Opções de velocidade (selecionada = 1)
    this.renderMenuOption('VELOCIDADE DA BOLA', cx, 340, model.ballSpeed, menuSelection === 1);

    // Botão iniciar
    const btnY = 420;
    const btnW = 200, btnH = 50;
    this.drawButton(ctx, 'INICIAR', cx - btnW / 2, btnY, btnW, btnH, NEON_COLORS.P1, NEON_COLORS.BALL, mouse);

    // Controles (acima do botão)
    neonText(ctx, 'Controles: W/S ou ↑/↓  |  ←/→ altera  |  Enter/Click inicia', cx, 390, '12px system-ui', NEON_COLORS.TEXT, 6);
  }

  /** Renderiza uma opção de menu (label + valor atual) */
  private renderMenuOption(label: string, cx: number, y: number, current: string, isSelected: boolean): void {
    const ctx = this.ctx;
    const labelColor = isSelected ? NEON_COLORS.BALL : NEON_COLORS.TEXT;
    const valueColor = isSelected ? NEON_COLORS.P1 : NEON_COLORS.BALL;
    const blink = isSelected && Date.now() % 1000 < 500; // Pisca quando selecionado

    neonText(ctx, label, cx, y, '16px system-ui', labelColor, isSelected ? 12 : 8);
    neonText(ctx, blink ? `[  ${current}  ]` : `<  ${current}  >`, cx, y + 30, 'bold 24px system-ui', valueColor, isSelected ? 20 : 15);
    // Dica de navegação
    neonText(ctx, '← / →  para alterar', cx, y + 60, '12px system-ui', isSelected ? '#aaa' : '#888', 5);
  }

  /** Renderiza Game Over */
  private renderGameOver(model: GameModel, mouse: { x: number; y: number; clicked: boolean }): void {
    const ctx = this.ctx;
    const cx = ARENA.W / 2;

    // Fundo semi-transparente sobre jogo
    ctx.fillStyle = 'rgba(10, 10, 18, 0.9)';
    ctx.fillRect(0, 0, ARENA.W, ARENA.H);

    // Título
    const isVictory = model.winner === 1;
    neonText(ctx, isVictory ? 'VITÓRIA!' : 'DERROTA', cx, 160, 'bold 64px system-ui', isVictory ? '#00ff88' : '#ff4466', 30);

    // Placar final
    neonText(ctx, `${model.score.p1}  -  ${model.score.p2}`, cx, 240, 'bold 48px system-ui', NEON_COLORS.TEXT, 20);

    // Botões
    const btnW = 220, btnH = 50;
    const btnY1 = 330;
    this.drawButton(ctx, 'JOGAR NOVAMENTE', cx - btnW / 2, btnY1, btnW, btnH, NEON_COLORS.P1, NEON_COLORS.BALL, mouse);

    const btnY2 = 400;
    this.drawButton(ctx, 'VOLTAR AO MENU', cx - btnW / 2, btnY2, btnW, btnH, NEON_COLORS.P2, NEON_COLORS.TEXT, mouse);

    // Dica
    neonText(ctx, 'Clique ou Enter para selecionar', cx, ARENA.H - 30, '13px system-ui', '#888', 5);
  }

  /** Desenha botão genérico com detecção de hover via mouse */
  private drawButton(
    ctx: CanvasRenderingContext2D,
    text: string, x: number, y: number, w: number, h: number,
    color: string, hoverColor: string, mouse: { x: number; y: number; clicked: boolean }
  ): void {
    // Verifica hover
    const hovered = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    const c = hovered ? hoverColor : color;
    const blur = hovered ? 25 : 15;

    ctx.save();
    ctx.shadowColor = c;
    ctx.shadowBlur = blur;
    ctx.fillStyle = c;

    const radius = 8;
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

    ctx.shadowBlur = 0;
    ctx.fillStyle = hovered ? '#ffffff' : '#e0e0e0';
    ctx.font = 'bold 20px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2);
    ctx.restore();
  }
}

/** Controller (Loop + Systems integration) */
export class GameController {
  private model: GameModel;
  private view: GameView;

  // Entidades
  private paddle1: Paddle;
  private paddle2: Paddle;
  private ball: Ball;

  // Systems
  private input: InputSystem;
  private physics: PhysicsSystem;
  private ai: AISystem;
  private particles: ParticleSystem;
  private audio: Audio;

  // Loop
  private running: boolean = false;
  private animationId: number | null = null;
  private lastFrame: number = 0;
  private ballResetTimer: number = 0;
  private waitingForReset: boolean = false;

  // Menu state
  private menuSelection: 0 | 1 = 0; // 0 = dificuldade, 1 = velocidade

  constructor(canvas: HTMLCanvasElement) {
    this.model = new GameModel();
    this.view = new GameView(canvas);

    // Entidades
    this.paddle1 = new Paddle('left');
    this.paddle2 = new Paddle('right');
    this.ball = new Ball();

    // Systems
    this.input = new InputSystem();
    this.audio = Audio.getInstance();
    this.physics = new PhysicsSystem(this.model, this.audio);
    this.ai = new AISystem();
    this.particles = new ParticleSystem();

    // Configura input callbacks para menu
    this.setupInputCallbacks();

    // Inicializa áudio no primeiro gesto
    this.setupAudioInit();
  }

  /** Configura callbacks de input para navegação de menu */
  private setupInputCallbacks(): void {
    this.input.onMenuUp = () => this.handleMenuUp();
    this.input.onMenuDown = () => this.handleMenuDown();
    this.input.onMenuLeft = () => this.handleMenuLeft();
    this.input.onMenuRight = () => this.handleMenuRight();
    this.input.onMenuSelect = () => this.handleMenuSelect();
    this.input.onMenuBack = () => this.handleMenuBack();
  }

  /** Inicializa áudio no primeiro gesto do usuário */
  private setupAudioInit(): void {
    const initAudio = () => {
      this.audio.init();
      this.audio.resume();
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
    window.addEventListener('click', initAudio, { once: true });
    window.addEventListener('keydown', initAudio, { once: true });
  }

  /** Inicia o loop principal */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.tick();
  }

  /** Para o loop */
  stop(): void {
    this.running = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /** Frame único do loop */
  private tick = (timestamp: number = performance.now()): void => {
    if (!this.running) return;

    const rawDt = timestamp - this.lastFrame;
    this.lastFrame = timestamp;

    // Normaliza dt para 60fps (clamp para evitar saltos grandes)
    const dt = Math.min(rawDt / (1000 / GAMEPLAY.TARGET_FPS), 3);

    this.update(dt);
    this.render();

    this.animationId = requestAnimationFrame(this.tick);
  };

  /** Atualização de lógica (Controller) */
  private update(dt: number): void {
    // Atualiza input
    this.input.update(dt, this.model.state);

    // Lógica baseada na tela atual
    if (this.model.isMenu()) {
      this.updateMenu(dt);
    } else if (this.model.isPlaying()) {
      this.updatePlaying(dt);
    } else if (this.model.isGameOver()) {
      this.updateGameOver(dt);
    }
  }

  /** Update no Menu */
  private updateMenu(_dt: number): void {
    // Mouse click handling para botões
    if (this.input.wasClicked()) {
      this.handleMenuMouseClick();
    }

    // Atualiza dificuldade na IA e velocidade na bola
    this.ai.setDifficulty(this.model.difficulty);
    this.ball.setSpeed(this.model.ballSpeed);
  }

  /** Handle mouse click no menu */
  private handleMenuMouseClick(): void {
    const { x, y } = this.input.mouse;
    const cx = ARENA.W / 2;

    // Botão INICIAR (y: 420, h: 50, w: 200)
    const btnStartY = 420;
    const btnW = 200, btnH = 50;
    if (x >= cx - btnW / 2 && x <= cx + btnW / 2 && y >= btnStartY && y <= btnStartY + btnH) {
      this.startGame();
      return;
    }

    // Opção DIFICULDADE (área clicável em torno do valor)
    const diffY = 290; // y + 30 do renderMenuOption
    if (x >= cx - 120 && x <= cx + 120 && y >= diffY - 20 && y <= diffY + 20) {
      this.menuSelection = 0;
      return;
    }

    // Opção VELOCIDADE (área clicável)
    const speedY = 370; // y + 30 do renderMenuOption
    if (x >= cx - 120 && x <= cx + 120 && y >= speedY - 20 && y <= speedY + 20) {
      this.menuSelection = 1;
      return;
    }
  }

  /** Update durante partida */
  private updatePlaying(dt: number): void {
    // Jogador 1 (input)
    this.paddle1.update(dt, this.input.playerDir);

    // IA (jogador 2)
    this.ai.update(this.paddle2, this.ball, dt);

    // Física (se não esperando reset)
    let lastScored: 1 | 2 | null = null;
    if (!this.waitingForReset) {
      const result = this.physics.update(this.ball, this.paddle1, this.paddle2, dt);
      lastScored = result.scored;

      // Partículas
      if (result.particles.length > 0) {
        this.particles.add(result.particles);
      }

      // Ponto marcado
      if (result.scored) {
        this.waitingForReset = true;
        this.ballResetTimer = GAMEPLAY.RESET_DELAY;
      }
    } else {
      // Timer de reset após gol
      this.ballResetTimer -= dt * (1000 / GAMEPLAY.TARGET_FPS);
      if (this.ballResetTimer <= 0 && lastScored) {
        this.physics.resetBall(this.ball, lastScored);
        this.waitingForReset = false;
        this.ai.reset();
      }
    }

    // Partículas sempre atualizam
    this.particles.update(dt);
  }

  /** Update Game Over */
  private updateGameOver(dt: number): void {
    // Partículas continuam
    this.particles.update(dt);

    // Mouse click handling para botões
    if (this.input.wasClicked()) {
      this.handleGameOverMouseClick();
    }
  }

  /** Handle mouse click no Game Over */
  private handleGameOverMouseClick(): void {
    const { x, y } = this.input.mouse;
    const cx = ARENA.W / 2;
    const btnW = 220, btnH = 50;

    // Botão JOGAR NOVAMENTE (y: 330)
    const btnY1 = 330;
    if (x >= cx - btnW / 2 && x <= cx + btnW / 2 && y >= btnY1 && y <= btnY1 + btnH) {
      this.startGame();
      return;
    }

    // Botão VOLTAR AO MENU (y: 400)
    const btnY2 = 400;
    if (x >= cx - btnW / 2 && x <= cx + btnW / 2 && y >= btnY2 && y <= btnY2 + btnH) {
      this.model.returnToMenu();
      this.ai.reset();
      this.particles.clear();
      this.menuSelection = 0;
      return;
    }
  }

  /** Renderização (View) */
  private render(): void {
    this.view.render(this.model, this.paddle1, this.paddle2, this.ball, this.particles, this.menuSelection, this.input.mouse);
  }

  // ===== Handlers de Menu (Keyboard Navigation) =====

  private handleMenuUp(): void {
    if (!this.model.isMenu()) return;
    // Alterna seleção entre dificuldade (0) e velocidade (1)
    this.menuSelection = this.menuSelection === 0 ? 1 : 0;
  }

  private handleMenuDown(): void {
    if (!this.model.isMenu()) return;
    this.menuSelection = this.menuSelection === 0 ? 1 : 0;
  }

  private handleMenuLeft(): void {
    if (!this.model.isMenu()) return;
    if (this.menuSelection === 0) {
      // Dificuldade
      const diffs: Difficulty[] = ['EASY', 'MEDIUM', 'IMPOSSIBLE'];
      const current = this.model.difficulty ?? 'MEDIUM';
      const idx = diffs.indexOf(current);
      const nextIdx = ((idx >= 0 ? idx : 1) - 1 + diffs.length) % diffs.length;
      const next = diffs[nextIdx];
      if (next) this.model.setDifficulty(next);
    } else {
      // Velocidade
      const speeds: BallSpeed[] = ['SLOW', 'NORMAL', 'FAST'];
      const current = this.model.ballSpeed ?? 'NORMAL';
      const idx = speeds.indexOf(current);
      const nextIdx = ((idx >= 0 ? idx : 1) - 1 + speeds.length) % speeds.length;
      const next = speeds[nextIdx];
      if (next) this.model.setBallSpeed(next);
    }
  }

  private handleMenuRight(): void {
    if (!this.model.isMenu()) return;
    if (this.menuSelection === 0) {
      // Dificuldade
      const diffs: Difficulty[] = ['EASY', 'MEDIUM', 'IMPOSSIBLE'];
      const current = this.model.difficulty ?? 'MEDIUM';
      const idx = diffs.indexOf(current);
      const nextIdx = ((idx >= 0 ? idx : 1) + 1) % diffs.length;
      const next = diffs[nextIdx];
      if (next) this.model.setDifficulty(next);
    } else {
      // Velocidade
      const speeds: BallSpeed[] = ['SLOW', 'NORMAL', 'FAST'];
      const current = this.model.ballSpeed ?? 'NORMAL';
      const idx = speeds.indexOf(current);
      const nextIdx = ((idx >= 0 ? idx : 1) + 1) % speeds.length;
      const next = speeds[nextIdx];
      if (next) this.model.setBallSpeed(next);
    }
  }

  private handleMenuSelect(): void {
    if (this.model.isMenu()) {
      this.startGame();
    } else if (this.model.isGameOver()) {
      this.startGame(); // Jogar novamente
    }
  }

  private handleMenuBack(): void {
    if (this.model.isGameOver()) {
      this.model.returnToMenu();
      this.ai.reset();
      this.particles.clear();
      this.menuSelection = 0;
    }
  }

  /** Inicia nova partida */
  private startGame(): void {
    this.model.startGame();
    this.paddle1.reset();
    this.paddle2.reset();
    this.ball.reset();
    this.ai.reset();
    this.particles.clear();
    this.waitingForReset = false;
    this.ballResetTimer = 0;
    // Aplica configurações atuais
    this.ai.setDifficulty(this.model.difficulty);
    this.ball.setSpeed(this.model.ballSpeed);
  }

  /** Getters para debug/teste */
  get gameModel(): GameModel { return this.model; }
  get gameView(): GameView { return this.view; }
}