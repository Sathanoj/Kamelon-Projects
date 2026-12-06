# TRD — Documento de Requisitos Técnicos

## Stack Escolhida
- **Linguagem:** TypeScript (strict mode)
- **Build:** Vite 5+ → `dist/` para deploy estático
- **Runtime:** Navegador (HTML5 Canvas 2D API)
- **Estilo:** Neon/arcade via `CanvasRenderingContext2D` (shadowBlur, filter, gradients)
- **Assets:** Zero externos — tudo gerado via código (fontes system, sons via Web Audio API oscillators, partículas via draw calls)
- **Deploy:** GitHub Pages / Netlify / Vercel (static hosting)

## Árvore de Diretórios
```text
src/
├── core/
│   ├── Game.ts           # Loop principal, estado global, transições de tela
│   ├── Config.ts         # Constantes: dificuldades, velocidades, cores, dimensões
│   └── Types.ts          # Interfaces compartilhadas (Vec2, Entity, GameState)
├── entities/
│   ├── Paddle.ts         # Raquete: posição, dimensões, cor, update/render
│   ├── Ball.ts           # Bola: posição, velocidade, raio, trail/partículas
│   └── Particle.ts       # Partícula de colisão: vida curta, fade out
├── systems/
│   ├── InputSystem.ts    # Teclado W/S + Setas; estado de teclas pressionadas
│   ├── PhysicsSystem.ts  # Movimento, colisão parede/raquete, pontuação
│   ├── AISystem.ts       # IA 3 níveis: Fácil (erro aleatório), Médio (pequeno erro), Impossível (tracking perfeito)
│   └── ParticleSystem.ts # Spawn/update/render de partículas neon
├── ui/
│   ├── Menu.ts           # Tela inicial: título, botões, seletores dificuldade/velocidade
│   ├── HUD.ts            # Placar durante o jogo
│   └── GameOver.ts       # Tela final: resultado, placar, botões reiniciar/sair
├── utils/
│   ├── CanvasUtils.ts    # Helpers: glow, neon rect, gradient, texto centralizado
│   ├── Audio.ts          # Web Audio API: beeps sintetizados (oscillator + gain)
│   └── MathUtils.ts      # Clamp, lerp, random range, intercept calculation
└── main.ts               # Bootstrap: init canvas, audio context, start Game
index.html                # Entry point Vite
vite.config.ts            # Config Vite (build: outDir=dist, base=/)
tsconfig.json             # Strict, ES2022, moduleResolution=bundler
package.json              # Scripts: dev, build, preview
```

## Modelagem de Dados / Entidades

### Config (src/core/Config.ts)
```ts
const DIFFICULTY = {
  EASY:   { errorRate: 0.6, reactionDelay: 120 },  // ms
  MEDIUM: { errorRate: 0.2, reactionDelay: 60 },
  IMPOSSIBLE: { errorRate: 0, reactionDelay: 0 }
} as const;

const BALL_SPEED = { SLOW: 4, NORMAL: 6, FAST: 8 }; // px/frame @ 60fps
const WIN_SCORE = 7;
const ARENA = { W: 800, H: 500, PADDLE_W: 12, PADDLE_H: 90, BALL_R: 8 };
const NEON_COLORS = { P1: '#00ffff', P2: '#ff00ff', BALL: '#ffff00', BG: '#0a0a12' };
```

### GameState (src/core/Types.ts)
```ts
type Screen = 'MENU' | 'PLAYING' | 'GAME_OVER';
type Difficulty = 'EASY' | 'MEDIUM' | 'IMPOSSIBLE';
type BallSpeed = 'SLOW' | 'NORMAL' | 'FAST';

interface GameState {
  screen: Screen;
  difficulty: Difficulty;
  ballSpeed: BallSpeed;
  score: { p1: number; p2: number };
  winner: 1 | 2 | null;
}
```

### Entidades (Position + Velocity + Renderable)
- **Paddle:** `{ x, y, w, h, color, speed }` — `update(dt, inputDir)`, `render(ctx)`
- **Ball:** `{ x, y, r, vx, vy, color, trail: Particle[] }` — `update(dt)`, `render(ctx)`
- **Particle:** `{ x, y, r, color, life, maxLife }` — `update(dt)`, `render(ctx)`

## Fluxos Técnicos

### Bootstrap (main.ts)
1. `canvas = document.querySelector('canvas')` → `ctx = canvas.getContext('2d')`
2. `Audio.init()` — cria `AudioContext` (suspended → resume on first user gesture)
3. `Game.init(canvas, ctx)` — injeta dependências, seta `screen = 'MENU'`
4. `requestAnimationFrame(loop)`

### Game Loop (Game.ts)
```ts
loop(timestamp) {
  dt = timestamp - lastFrame; lastFrame = timestamp;
  input.update();                    // InputSystem: lê teclas
  if (state.screen === 'PLAYING') {
    physics.update(dt);              // PhysicsSystem: move ball, colisões, pontos
    ai.update(dt);                   // AISystem: move paddle IA
    particles.update(dt);            // ParticleSystem: spawn/decay
  }
  render();                          // View: clear → entities → ui → particles
  requestAnimationFrame(loop);
}
```

### IA (AISystem.ts)
- **TargetY** = bola.y (centro)
- **Erro** = `Math.random() < difficulty.errorRate ? randomOffset(±paddleH/2) : 0`
- **Delay** = `setTimeout(() => paddle.moveTowards(targetY + erro), difficulty.reactionDelay)`
- **Impossível:** `errorRate=0, delay=0` → tracking frame-perfeito

### Física (PhysicsSystem.ts)
- Bola: `x += vx * dt`, `y += vy * dt` (dt normalizado para 60fps: `dt/16.67`)
- Colisão topo/fundo: `vy *= -1`, spawn particles
- Colisão raquete: `vx *= -1`, `vy += (ball.y - paddle.centerY) * 0.15` (ângulo), spawn particles, beep
- Gols: `x < 0 → score.p2++`, `x > W → score.p1++`, reset bola centro, direção para quem sofreu gol
- Checa vitória: `score >= 7 → screen = 'GAME_OVER'`

### Render (View (MVC))
- `ctx.fillStyle = BG` → `fillRect(0,0,W,H)`
- Entidades: `renderNeonRect(ctx, paddle)`, `renderNeonCircle(ctx, ball)`, `renderParticles(ctx)`
- `ctx.shadowBlur = 15`, `ctx.shadowColor = entity.color`, `ctx.filter = 'brightness(1.3)'`
- HUD: `fillText(`${p1} - ${p2}`, W/2, 50)` neon glow
- Menu/GameOver: centralizado, botões com hover glow

### Áudio (Audio.ts)
- `AudioContext` singleton
- `playBeep(freq, duration, type='square')` — oscillator + gain envelope (attack 0.001, release duration)
- Frequências: paddle hit 440Hz, wall hit 220Hz, score 110Hz

## Tratamento de Erros
- **Canvas não suportado:** `fallback` → alerta + `document.body.innerHTML = 'Seu navegador não suporta Canvas 2D'`
- **AudioContext bloqueado:** `resume()` no primeiro `click`/`keydown` (user gesture)
- **Resize:** `window.addEventListener('resize', debounce(resizeCanvas, 100))` — mantém aspect ratio, escala via CSS `transform: scale()`
- **TypeScript strict:** `noImplicitAny`, `strictNullChecks` — erros de compilação = build falha
- **Try/catch** em `Audio.init()` e `main.ts` bootstrap — loga no console, não quebra jogo