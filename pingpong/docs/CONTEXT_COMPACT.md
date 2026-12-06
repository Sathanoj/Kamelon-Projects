# CONTEXT COMPACTO — PONG Neon Arcade
> Resumo decisório da sessão Kamelon (Setup → Análise → Planejamento → Execução completa)
> **Data:** 2026-12-05 | **MVP:** `[x] Concluído` | **Próximo:** Evoluções

---

## 1. ESCOPO APROVADO (BRD)

### Visão
Jogo **Pong clássico single-player** para **aprendizado de game dev web**. IA com **3 níveis de dificuldade**. Estilo **neon/arcade**. Deploy estático (GitHub Pages/Netlify/Vercel).

### MVP (RF01–RF09)
| ID | Requisito | Critério Observável |
|----|-----------|---------------------|
| RF01 | Menu com seletores | Tela "PONG", botão Iniciar, dropdown Dificuldade (Fácil/Médio/Impossível), Velocidade (Lenta/Normal/Rápida) |
| RF02 | Loop jogável | Arena neon, 2 raquetes, bola, placar 0-0, input W/S/Setas responde |
| RF03 | IA 3 níveis | Fácil erra ~50%, Médio ~25%, Impossível ~5% (determinístico, sem ML) |
| RF04 | Velocidade configurável | Menu altera velocidade inicial (5/7/9 px/frame) |
| RF05 | Colisão + pontuação | Bola rebate paredes/raquetes, gol = ponto, placar atualiza |
| RF06 | Vitória a 7 | Jogo para em 7 pontos, mostra Game Over |
| RF07 | Tela Game Over | "VITÓRIA"/"DERROTA", placar final, botões Jogar Novamente / Voltar ao Menu |
| RF08 | Estilo neon/arcade | Fundo escuro, cores neon, glow (shadowBlur), partículas em colisões |
| RF09 | Build deploy estático | `npm run build` → `dist/index.html` + `dist/assets/*.js` |

### Fora de Escopo
- Multiplayer online, IA/ML, persistência de high scores, editor de níveis, power-ups, gamepad, 2P local, PWA

### Regras de Negócio (RN)
- RN01: IA puramente determinística (sem ML)
- RN02: Velocidade bola **fixa** durante partida (config só no menu)
- RN03: Controles W/S **OU** Setas (não ambos simultâneos no código)
- RN04: Single-player only
- RN05: Sem persistência (fecha aba = perde progresso)
- RN06: Partículas/glow apenas visuais

---

## 2. ARQUITETURA APROVADA (TRD)

### Stack
- **TypeScript 5+ (strict)** + **Vite 5+** → `dist/`
- **HTML5 Canvas 2D API** (não WebGL)
- **Web Audio API** (oscillators sintetizados, zero assets)
- **Zero dependências runtime** — apenas devDeps

### Padrão: MVC Simplificado
```
Model (core/)     → GameState, Config, Types (estado puro)
View (utils/CanvasUtils + GameView)  → Render neon, HUD, menus
Controller (GameController)          → Loop 60fps, integra Systems
Systems/            → Input, Physics, AI, Particles
Entities/           → Paddle, Ball, Particle (dados + render)
Utils/              → Math, Audio, Canvas helpers
```

### Estrutura `src/`
```
core/       Types.ts, Config.ts, Game.ts (Model+View+Controller)
entities/   Paddle.ts, Ball.ts, Particle.ts
systems/    InputSystem.ts, PhysicsSystem.ts, AISystem.ts, ParticleSystem.ts
utils/      MathUtils.ts, Audio.ts, CanvasUtils.ts
main.ts     # Bootstrap
```

### Decisões Arquiteturais (ADRs)
| ADR | Decisão | Justificativa |
|-----|---------|---------------|
| 001 | MVC vs ECS | Projeto pequeno, didático, separação clara |
| 002 | Zero assets | Elimina pipeline, foco no código, deploy trivial |
| 003 | IA determinística | Requisito de aprendizado, comportamento testável |
| 004 | Velocidade fixa | Simplifica física, dificuldade só via IA |
| 005 | Canvas 2D | API simples, suporte universal, suficiente para 2D neon |

---

## 3. PLANO EXECUTADO (7 Etapas)

| Etapa | Status | Entrega Principal | Prova |
|-------|--------|-------------------|-------|
| 1 | `[x]` | Vite + TS strict + ESLint/Prettier + canvas neon "PONG" | `build 62ms`, `typecheck 0 errors` |
| 2 | `[x]` | Types, Config (DIFFICULTY, BALL_SPEED, ARENA, NEON_COLORS, WIN_SCORE=7, GAMEPLAY, AUDIO), GameModel+GameLoop | `build 71ms`, `typecheck 0 errors` |
| 3/4 | `[x]` | **Entidades + Systems + Loop completo** — Paddle/Ball/Particle, Input/Physics/AI/Particles, GameController MVC | `build 134ms`, `typecheck 0 errors` |
| 5 | `[x]` | UI integrada no GameView (Menu/HUD/GameOver com hover, seleção piscante) | Incluso na 3/4 |
| 6 | `[x]` | Áudio Web Audio API (beeps 440/220/110Hz square/triangle/sawtooth) | Incluso na 3/4 |
| 7 | `[x]` | Build final verificado, `README.md` com deploy (GitHub Pages/Netlify/Vercel) | `build 131ms`, `dist/` gerado |

---

## 4. DESAFIOS RESOLVIDOS

| Problema | Solução | Arquivos |
|----------|---------|----------|
| **Bola atravessa raquete / 0-7 instantâneo** | **Colisão preditiva (swept)** — calcula posição futura, detecta cruzamento da borda *antes* de mover, posiciona corretamente | `PhysicsSystem.ts`, `Ball.ts` (updateTrailOnly) |
| **IA nunca erra (bola lenta)** | `BALL_SPEED` ↑ (5/7/9), `DIFFICULTY` com `paddleSpeedMult` (0.5×/0.7×/1.0×), `errorRate` ajustado (50%/25%/5%) | `Config.ts`, `AISystem.ts`, `Paddle.ts` (moveTowards com customSpeed) |
| **Setas ↑/↓ não funcionam no menu** | `InputSystem` mapeia arrowup/arrowdown + W/S para `MENU_UP/DOWN` **sempre** (funciona em menu e jogo) | `InputSystem.ts` |
| **Texto "Controles" sobrepõe botão INICIAR** | Movido para y=390 (acima do botão em y=420) | `Game.ts` (GameView.renderMenu) |
| **Score 1 ponto/gol confirmado** | Regra BRD mantida: `WIN_SCORE = 7`, cada gol = `score++` | `Config.ts`, `GameModel.registerPoint` |

---

## 5. CONFIGURAÇÕES FINAIS (Config.ts)

```typescript
DIFFICULTY = {
  EASY:       { errorRate: 0.50, reactionDelay: 150, paddleSpeedMult: 0.5 },
  MEDIUM:     { errorRate: 0.25, reactionDelay: 80,  paddleSpeedMult: 0.7 },
  IMPOSSIBLE: { errorRate: 0.05, reactionDelay: 20,  paddleSpeedMult: 1.0 }
}

BALL_SPEED = { SLOW: 5, NORMAL: 7, FAST: 9 }  // px/frame @ 60fps

WIN_SCORE = 7

ARENA = { W: 800, H: 500, PADDLE_W: 12, PADDLE_H: 90, BALL_R: 8 }

NEON_COLORS = { P1: '#00ffff', P2: '#ff00ff', BALL: '#ffff00', BG: '#0a0a12', ... }

GAMEPLAY = { PADDLE_SPEED: 8, ANGLE_FACTOR: 0.15, RESET_DELAY: 1000ms, ... }

AUDIO = { PADDLE_HIT: 440Hz, WALL_HIT: 220Hz, SCORE: 110Hz, DURATION: 0.08s }
```

---

## 6. CONTROLES IMPLEMENTADOS

| Contexto | Teclas | Mouse |
|----------|--------|-------|
| **Menu** | ↑/↓/W/S = alterna opção (Dificuldade ↔ Velocidade)<br>←/→/A/D = muda valor<br>Enter/Espaço = confirmar/Iniciar | Hover real nos botões, Click = seleciona |
| **Jogo** | W/S ou ↑/↓ = move raquete (playerDir -1/0/1) | — |
| **Game Over** | Enter = Jogar Novamente<br>Escape = Voltar ao Menu | Click nos botões |

---

## 7. COMO TESTAR (Critério de Aceite Final)

```bash
npm run dev
```
1. **Menu** → ↑/↓ destaca opção (pisca `[ VALOR ]`), ←/→ muda **Dificuldade** (Fácil/Médio/Impossível) ou **Velocidade** (Lenta/Normal/Rápida), Enter/Click **INICIAR** → entra no jogo
2. **Jogo** → W/S move raquete, bola **não atravessa raquete**, trail/partículas/sons nas colisões, IA erra conforme dificuldade (Fácil erra muito), placar 1 ponto/gol
3. **7 pontos** → **Game Over** → "VITÓRIA"/"DERROTA", placar final, botões com **hover**, Click **Jogar Novamente** reinicia, Click **Voltar ao Menu** volta
4. **Texto "Controles" acima do botão** (não sobreposto)

```bash
npm run build && npm run preview  # Testa build de produção em localhost:4173
```

---

## 8. PRÓXIMOS PASSOS SUGERIDOS (Backlog)

| Prioridade | Ideia | Esforço |
|------------|-------|---------|
| Alta | **Partículas persistentes** no menu (fundo vivo) | Baixo |
| Alta | **Efeito screen shake** em colisões fortes | Baixo |
| Média | **High score localStorage** (persiste entre sessões) | Baixo |
| Média | **Modo 2 jogadores local** (W/S vs ↑/↓) | Médio |
| Média | **Power-ups** (speed boost, paddle grow, multi-ball) | Médio |
| Baixa | **Tela de configurações** (volume, cores, resolução) | Médio |
| Baixa | **PWA** (service worker, manifest, instalável) | Baixo |
| Baixa | **Leaderboard online** (Firebase/Supabase) | Alto |

---

## 9. COMANDOS ÚTEIS

```bash
npm run dev        # Dev server com HMR (localhost:5173)
npm run build      # Build produção → dist/
npm run preview    # Serve dist/ localmente (localhost:4173)
npm run typecheck  # tsc --noEmit (0 errors)
npm run lint       # ESLint
```

---

## 10. ARQUIVOS-CHAVE PARA MANUTENÇÃO

| Arquivo | Responsabilidade |
|---------|------------------|
| `src/core/Config.ts` | **Todas as constantes** — ajustar dificuldade, velocidade, arena, cores, áudio |
| `src/systems/AISystem.ts` | Lógica da IA — interceptação, erro, delay, velocidade |
| `src/systems/PhysicsSystem.ts` | Colisão preditiva, gols, partículas, sons |
| `src/core/Game.ts` | GameModel/View/Controller — estados, loop, render, input handlers |
| `src/utils/CanvasUtils.ts` | Primitivas neon (rect, circle, text, arena, buttons) |
| `src/utils/Audio.ts` | Beeps sintetizados (frequência, tipo, envelope) |

---

> **Este documento é a fonte da verdade para evoluções futuras.** Atualize-o a cada novo ciclo Kamelon (`/brd` → `/plan` → `/code`).