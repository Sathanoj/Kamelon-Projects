# Contexto do Projeto

> Resumo vivo do projeto. Atualizado a cada mudança relevante de stack, arquitetura ou convenção.

## Stack
- **Linguagem:** TypeScript 5+ (strict mode)
- **Build:** Vite 5+ → `dist/` (static deploy)
- **Runtime:** Navegador — HTML5 Canvas 2D API
- **Estilo:** Neon/arcade via `CanvasRenderingContext2D` (shadowBlur, filter, gradients)
- **Áudio:** Web Audio API (oscillators sintetizados, zero arquivos)
- **Assets:** Zero externos — tudo gerado via código
- **Deploy:** GitHub Pages / Netlify / Vercel (static hosting)

## Arquitetura
- **Padrão:** MVC simplificado (Model-View-Controller)
  - **Model:** `src/core/` — `GameState`, `Config`, `Types` — estado puro, sem side effects
  - **View:** `src/ui/` + `src/utils/CanvasUtils` — render Canvas, neon glow, partículas, HUD, menus
  - **Controller:** `src/systems/` — `InputSystem`, `PhysicsSystem`, `AISystem`, `ParticleSystem` — lógica de atualização
- **Entidades:** `src/entities/` — `Paddle`, `Ball`, `Particle` (dados + render próprio)
- **Bootstrap:** `src/main.ts` — init canvas, audio, loop principal
- **Estrutura por feature/módulo:** `src/{core,entities,systems,ui,utils}/`

## Comandos
- **Dev:** `npm run dev` — Vite dev server com HMR
- **Build:** `npm run build` — Gera `dist/` otimizado (minify, hash assets)
- **Preview:** `npm run preview` — Serve `dist/` localmente para testar build
- **Type-check:** `npm run typecheck` — `tsc --noEmit` (CI)
- **Lint:** `npm run lint` — ESLint (se configurado)

## Convenções
- **Código:** TypeScript strict (`noImplicitAny`, `strictNullChecks`, `noUncheckedIndexedAccess`)
- **Formatação:** Prettier (single quotes, 2 spaces, trailing comma es5, printWidth 100)
- **Nomenclatura:**
  - Arquivos: PascalCase para classes (`Paddle.ts`), camelCase para utils (`mathUtils.ts`)
  - Variáveis/funções: camelCase
  - Constantes: UPPER_SNAKE_CASE
  - Tipos/Interfaces: PascalCase (`GameState`, `Vec2`)
- **Commits:** Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`)
- **Branches:** `main` (protegida), `feat/*`, `fix/*` — PR obrigatório
- **Zero dependências runtime** — apenas Vite + TypeScript + ESLint/Prettier de dev

## Decisões de Arquitetura (ADRs)
- **ADR-001:** MVC simplificado em vez de ECS — projeto pequeno, separação Model/View/Controller é mais didática e direta
- **ADR-002:** Zero assets externos — elimina pipeline de build de assets, foco no código, deploy trivial
- **ADR-003:** IA determinística por nível (sem ML) — requisito de aprendizado, comportamento previsível e testável
- **ADR-004:** Velocidade da bola fixa por partida — simplifica física, torna dificuldade só sobre IA
- **ADR-005:** Canvas 2D (não WebGL) — API mais simples, suporte universal, suficiente para 2D neon