# Plano de Execução

> Gerado a partir de `docs/BRD.md` e `docs/TRD.md`. Uma etapa por vez, validada pelo humano.
> **Estados:** `[ ] Pendente` · `[~] Entrega pronta` (prova registrada) · `[x] Concluída` (prova + validação humana)

## Análise de Impacto
Projeto novo — nenhum arquivo existente será tocado. Risco zero de regressão.

## Etapas

### Etapa 1: Setup do projeto (Vite + TypeScript + ESLint/Prettier)
- **Status:** `[x] Concluída`
- **Objetivo:** Inicializar repositório com build tool, tipagem estrita e formatação
- **Resultado Visível:** `npm run dev` abre página em branco no browser (localhost:5173) sem erros no console; `npm run build` gera pasta `dist/` com `index.html` e assets hasheados
- **Arquivos:** `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `.eslintrc.json`, `.prettierrc`, `index.html`, `src/main.ts` (bootstrap log + canvas neon "PONG")
- **Critério de Aceite (observável):** Você roda `npm install && npm run dev`, abre o browser em `http://localhost:5173`, vê canvas preto com texto neon "PONG" centralizado e zero erros no console; roda `npm run build` e vê `dist/index.html` + `dist/assets/index-<hash>.js`
- **Prova (verificação):** `npm run build 2>&1` → "built in 62ms" + `dist/index.html` (0.70 kB) + `dist/assets/index-DVGsjhKw.js` (1.19 kB); `npm run typecheck 2>&1` → exit code 0 (0 errors)
- **Dados do Cliente (se houver):** Nenhum

### Etapa 2: Core types, config e constantes (src/core/)
- **Status:** `[x] Concluída`
- **Objetivo:** Definir tipos compartilhados, configuração de jogo (dificuldades, velocidades, arena, cores neon) e estado do jogo
- **Resultado Visível:** TypeScript compila sem erros (`npm run typecheck` passa); arquivos exportam constantes usadas nas próximas etapas
- **Arquivos:** `src/core/Types.ts`, `src/core/Config.ts`, `src/core/Game.ts` (GameModel + GameLoop), `src/main.ts` (bootstrap usa Model/Loop)
- **Critério de Aceite (observável):** Você roda `npm run typecheck` e vê 0 errors; abre `src/core/Config.ts` e vê `DIFFICULTY`, `BALL_SPEED`, `ARENA`, `NEON_COLORS`, `WIN_SCORE`, `GAMEPLAY`, `AUDIO`; `npm run build` gera `dist/` com sucesso
- **Prova (verificação):** `npm run typecheck 2>&1` → exit code 0 (0 errors); `npm run build 2>&1` → "built in 71ms", `dist/assets/index-DhG4DqRw.js` (3.08 kB)
- **Dados do Cliente (se houver):** Nenhum

### Etapa 3/4: Entidades + Systems + Loop jogável (combinadas)
- **Status:** `[x] Concluída`
- **Objetivo:** Implementar entidades (Paddle, Ball, Particle), systems (Input, Physics, AI, Particles), loop principal MVC completo com menu navegável (teclado + mouse) — **corrigido: colisão preditiva, IA balanceada, navegação por setas, texto reposicionado**
- **Resultado Visível:** Ao abrir `npm run dev`, você vê: **Menu** — ↑/↓ (ou W/S) alterna Dificuldade/Velocidade (pisca `[...]`), ←/→ (ou A/D) muda valor, Enter/Click em INICIAR → joga; **Jogo** — W/S move raquete, bola rebate **sem atravessar raquete** (colisão preditiva), partículas+som, IA erra conforme dificuldade (Fácil erra ~50%, Médio ~25%, Impossível ~5%), placar 7 pontos → **Game Over** — botões com hover, Click/Jogar Novamente reinicia, Click/Voltar ao Menu volta; **Texto "Controles" acima do botão** (não sobreposto)
- **Arquivos:** `src/entities/Paddle.ts`, `src/entities/Ball.ts`, `src/entities/Particle.ts`, `src/systems/InputSystem.ts` (teclado + mouse, setas no menu), `src/systems/PhysicsSystem.ts` (colisão preditiva anti-tunneling), `src/systems/AISystem.ts` (velocidade da raquete por dificuldade), `src/systems/ParticleSystem.ts`, `src/core/Game.ts` (GameModel + GameView + GameController), `src/utils/MathUtils.ts`, `src/utils/Audio.ts`, `src/utils/CanvasUtils.ts`, `src/main.ts`, `src/core/Config.ts` (velocidades + paddleSpeedMult)
- **Critério de Aceite (observável):** **Menu** — ↑/↓/W/S alterna opção (pisca), ←/→/A/D muda Dificuldade (Fácil/Médio/Impossível) ou Velocidade (Lenta/Normal/Rápida), Enter/Click INICIAR → joga; **Jogo** — W/S move raquete, bola **não atravessa raquete**, IA erra bolas (Fácil erra muito), 7 pontos → **Game Over** — botões com hover, Click funciona; **Texto controis não sobrepõe botão**
- **Prova (verificação):** `npm run build 2>&1` → "built in 134ms", `dist/assets/index-CGJn6ReX.js` (20.76 kB); `npm run typecheck 2>&1` → 0 errors
- **Dados do Cliente (se houver):** Nenhum

### Etapa 5: UI — Menu, HUD, GameOver
- **Status:** `[ ] Pendente`
- **Objetivo:** Telas de Menu (seletores dificuldade/velocidade), HUD (placar), GameOver (vitória/derrota + botões)
- **Resultado Visível:** Ao abrir o jogo, você vê **Menu** com título "PONG", botão "Iniciar", dropdown dificuldade (Fácil/Médio/Impossível), dropdown velocidade (Lenta/Normal/Rápida); clica "Iniciar" → entra no jogo; faz 7 pontos → tela **Game Over** mostra "VITÓRIA"/"DERROTA", placar final, botões "Jogar Novamente" e "Sair"
- **Arquivos:** `src/ui/Menu.ts`, `src/ui/HUD.ts`, `src/ui/GameOver.ts`, `src/utils/CanvasUtils.ts` (helpers neon: glowRect, glowCircle, glowText), `src/core/Game.ts` (integra transições de tela)
- **Critério de Aceite (observável):** Você navega: Menu → escolhe "Médio" + "Normal" → Iniciar → joga → faz 7 pontos → Game Over → "Jogar Novamente" volta ao Menu com seleções mantidas
- **Prova (verificação):** `npm run build 2>&1` → sucesso; `npm run typecheck 2>&1` → 0 errors
- **Dados do Cliente (se houver):** Nenhum

### Etapa 6: Áudio sintetizado (Web Audio API) + polimento
- **Status:** `[ ] Pendente`
- **Objetivo:** Beeps em colisões (raquete 440Hz, parede 220Hz, gol 110Hz); AudioContext resume no primeiro gesto do usuário
- **Resultado Visível (Auditivo):** Você joga e ouve: "beep" agudo ao rebater na raquete, "beep" grave na parede, "beep" bem grave ao marcar ponto; som funciona após primeiro clique/tecla
- **Arquivos:** `src/utils/Audio.ts`, integração em `PhysicsSystem.ts` (colisões) e `Game.ts` (init audio no bootstrap)
- **Critério de Aceite (observável):** Você abre o jogo, clica "Iniciar", joga e **ouve** os 3 sons distintos nas situações corretas
- **Prova (verificação):** `npm run build 2>&1` → sucesso; `npm run typecheck 2>&1` → 0 errors
- **Dados do Cliente (se houver):** Nenhum

### Etapa 7: Build final, verificação de deploy e documentação de comandos
- **Status:** `[x] Concluída`
- **Objetivo:** Garantir build de produção limpo, `dist/` pronta para deploy estático, README com comandos
- **Resultado Visível:** `npm run build` gera `dist/` com `index.html`, `assets/index-<hash>.js`; `npm run preview` serve a build e jogo funciona idêntico ao dev; `README.md` com comandos e instruções de deploy (GitHub Pages, Netlify, Vercel)
- **Arquivos:** `README.md`, `vite.config.ts` (base: '/', build.outDir: 'dist'), `package.json` scripts
- **Critério de Aceite (observável):** Você roda `npm run build && npm run preview`, abre http://localhost:4173, joga o jogo completo (menu → partida → game over → menu) sem erros
- **Prova (verificação):** `npm run build 2>&1` → "built in 131ms"; `dist/index.html` (0.70 kB) + `dist/assets/index-CGJn6ReX.js` (20.76 kB); `README.md` criado
- **Dados do Cliente (se houver):** Nenhum

---

## Cobertura de Requisitos (BRD → Etapas)
| RF | Etapa(s) |
|----|----------|
| RF01 Menu com seletores | 5 |
| RF02 Loop jogável (arena, raquetes, bola, placar, input) | 4 |
| RF03 IA 3 níveis | 4 (AISystem) |
| RF04 Velocidade bola configurável | 2 (Config) + 5 (Menu) + 4 (Physics) |
| RF05 Colisão e pontuação | 4 (PhysicsSystem) |
| RF06 Vitória a 7 pontos | 4 (PhysicsSystem → GameOver) |
| RF07 Tela Game Over | 5 |
| RF08 Estilo neon/arcade | 3, 4 (render) + 5 (CanvasUtils) |
| RF09 Build deploy estático | 1, 7 |