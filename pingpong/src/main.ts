// src/main.ts — Bootstrap: inicializa canvas, controller e loop
import { GameController } from './core/Game';

console.log('[PONG] Bootstrap v1.0.0 — MVC completo (Model/View/Controller)')

const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')

if (!ctx) {
  throw new Error('Canvas 2D context not supported')
}

// Controller (integra Model + View + Systems)
const game = new GameController(canvas)
game.start()

// Debug: expõe no window para inspeção no console
;(window as any).__PONG__ = game

console.log('[PONG] Jogo iniciado — Menu ativo')
export {} // Torna módulo ES