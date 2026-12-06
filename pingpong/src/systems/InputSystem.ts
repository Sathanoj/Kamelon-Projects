// src/systems/InputSystem.ts — Sistema de input teclado + mouse
import type { GameState } from '../core/Types';

/** Teclas pressionadas atualmente */
const keysPressed = new Set<string>();

/** Mapeamento de teclas para ações de jogo (durante partida) */
const GAME_KEY_MAP: Record<string, 'UP' | 'DOWN'> = {
  'w': 'UP', 'arrowup': 'UP',
  's': 'DOWN', 'arrowdown': 'DOWN',
};

/** Mapeamento de teclas para ações de menu */
const MENU_KEY_MAP: Record<string, 'MENU_UP' | 'MENU_DOWN' | 'MENU_LEFT' | 'MENU_RIGHT' | 'MENU_SELECT' | 'MENU_BACK'> = {
  'arrowup': 'MENU_UP', 'w': 'MENU_UP',
  'arrowdown': 'MENU_DOWN', 's': 'MENU_DOWN',
  'arrowleft': 'MENU_LEFT', 'a': 'MENU_LEFT',
  'arrowright': 'MENU_RIGHT', 'd': 'MENU_RIGHT',
  'enter': 'MENU_SELECT', ' ': 'MENU_SELECT',
  'escape': 'MENU_BACK'
};

export interface MouseState {
  x: number;
  y: number;
  clicked: boolean;
}

export class InputSystem {
  /** Direção vertical do jogador (-1, 0, 1) */
  playerDir = 0;

  /** Estado do mouse */
  mouse: MouseState = { x: 0, y: 0, clicked: false };

  /** Callbacks para ações de menu */
  onMenuUp?: () => void;
  onMenuDown?: () => void;
  onMenuLeft?: () => void;
  onMenuRight?: () => void;
  onMenuSelect?: () => void;
  onMenuBack?: () => void;

  constructor() {
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('click', (e) => this.onMouseClick(e));
  }

  private onKeyDown(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    keysPressed.add(key);

    // Previne scroll com setas/espaço
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'enter'].includes(key)) {
      e.preventDefault();
    }

    // Ações dependem do estado do jogo (passado via update)
    // Por enquanto, processamos ambos - o GameController ignora o que não aplica
    const gameAction = GAME_KEY_MAP[key];
    const menuAction = MENU_KEY_MAP[key];

    if (gameAction) {
      switch (gameAction) {
        case 'UP': this.playerDir = -1; break;
        case 'DOWN': this.playerDir = 1; break;
      }
    }

    if (menuAction) {
      switch (menuAction) {
        case 'MENU_UP': this.onMenuUp?.(); break;
        case 'MENU_DOWN': this.onMenuDown?.(); break;
        case 'MENU_LEFT': this.onMenuLeft?.(); break;
        case 'MENU_RIGHT': this.onMenuRight?.(); break;
        case 'MENU_SELECT': this.onMenuSelect?.(); break;
        case 'MENU_BACK': this.onMenuBack?.(); break;
      }
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    keysPressed.delete(key);

    const gameAction = GAME_KEY_MAP[key];
    if (gameAction) {
      switch (gameAction) {
        case 'UP':
        case 'DOWN':
          // Só zera se a tecla oposta não estiver pressionada
          const upPressed = keysPressed.has('w') || keysPressed.has('arrowup');
          const downPressed = keysPressed.has('s') || keysPressed.has('arrowdown');
          if (upPressed && !downPressed) this.playerDir = -1;
          else if (!upPressed && downPressed) this.playerDir = 1;
          else this.playerDir = 0;
          break;
      }
    }
  }

  private onMouseMove(e: MouseEvent): void {
    const canvas = document.getElementById('game') as HTMLCanvasElement;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    this.mouse.x = (e.clientX - rect.left) * scaleX;
    this.mouse.y = (e.clientY - rect.top) * scaleY;
  }

  private onMouseClick(_e: MouseEvent): void {
    this.mouse.clicked = true;
    requestAnimationFrame(() => { this.mouse.clicked = false; });
  }

  /** Atualiza estado (chamado a cada frame) */
  update(_dt: number, _state: GameState): void {
    // Reset click flag após processar
    if (this.mouse.clicked) {
      this.mouse.clicked = false;
    }
  }

  /** Verifica se tecla está pressionada */
  isPressed(key: string): boolean {
    return keysPressed.has(key.toLowerCase());
  }

  /** Verifica se mouse foi clicado neste frame */
  wasClicked(): boolean {
    return this.mouse.clicked;
  }

  /** Limpa callbacks (cleanup) */
  destroy(): void {
    this.onMenuUp = this.onMenuDown = this.onMenuLeft = this.onMenuRight = this.onMenuSelect = this.onMenuBack = undefined;
  }
}