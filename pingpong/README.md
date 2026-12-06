# PONG — Neon Arcade

Jogo Pong clássico single-player com IA em 3 níveis, estilo neon/arcade, construído com **TypeScript + Vite + HTML5 Canvas**.

> 🦎 Construído com o [Motor Kamelon](https://github.com/Sathanoj/Kamelon) — protocolo de engenharia guiado por IA (escopo → planejamento → execução com validação humana). O processo completo (BRD, TRD, PLAN, SESSION, CONTEXT_COMPACT) está em [`docs/`](docs/).
>
> ⚠️ **Motor não versionado** — instale localmente com `kamelon init` (veja [README do Kamelon](https://github.com/Sathanoj/Kamelon#instala%C3%A7%C3%A3o)).

## 🎮 Jogar Online
- **GitHub Pages:** `https://<seu-usuario>.github.io/pingpong/` (após deploy)
- **Netlify/Vercel:** Conecte o repo e faça deploy automático da pasta `dist/`

## 🕹️ Controles
| Ação | Teclas |
|------|--------|
| Mover raquete (jogo) | `W` / `S` ou `↑` / `↓` |
| Navegar menu (↑/↓) | `↑` / `↓` ou `W` / `S` |
| Alterar opção (←/→) | `←` / `→` ou `A` / `D` |
| Confirmar / Iniciar | `Enter` ou `Espaço` ou `Click` |
| Voltar (Game Over) | `Escape` ou `Click` em "VOLTAR AO MENU" |

## ⚙️ Configurações do Menu
- **Dificuldade da IA:** Fácil (erra ~50%) • Médio (erra ~25%) • Impossível (erra ~5%)
- **Velocidade da Bola:** Lenta (5) • Normal (7) • Rápida (9)

## 🏗️ Desenvolvimento

### Pré-requisitos
- Node.js 18+
- npm 9+

### Instalação
```bash
# 1. Instale as dependências do projeto
npm install

# 2. Instale o Motor Kamelon (para continuar o desenvolvimento com IA)
kamelon init
# ou: npx kamelon@0.0.1-alpha init
```

### Servidor de desenvolvimento (com HMR)
```bash
npm run dev
# Abre em http://localhost:5173
```

### Build de produção
```bash
npm run build
# Gera pasta dist/ pronta para deploy estático
```

### Preview da build local
```bash
npm run preview
# Serve dist/ em http://localhost:4173
```

### Type-check
```bash
npm run typecheck
```

### Lint
```bash
npm run lint
```

## 📁 Estrutura do Projeto
```
src/
├── core/
│   ├── Types.ts      # Interfaces compartilhadas (Vec2, GameState, etc.)
│   ├── Config.ts     # Constantes: dificuldades, velocidades, arena, cores, áudio
│   └── Game.ts       # MVC: GameModel + GameView + GameController
├── entities/
│   ├── Paddle.ts     # Raquete: movimento, clamp, render neon
│   ├── Ball.ts       # Bola: física, trail, bounce com ângulo, reset
│   └── Particle.ts   # Partícula: vida, fade, render neon
├── systems/
│   ├── InputSystem.ts    # Teclado (W/S/Setas) + Mouse (posição + click)
│   ├── PhysicsSystem.ts  # Colisão preditiva (anti-tunneling), gols, partículas, áudio
│   ├── AISystem.ts       # IA 3 níveis: interceptação + erro + velocidade variável
│   └── ParticleSystem.ts # Pool de partículas
├── utils/
│   ├── MathUtils.ts  # clamp, lerp, intercept, colisão círculo-rect
│   ├── Audio.ts      # Web Audio API: beeps sintetizados (square/triangle/sawtooth)
│   └── CanvasUtils.ts # Helpers neon: rect, circle, text, arena, botões
└── main.ts           # Bootstrap: init canvas, GameController, loop
```

## 🎨 Características Técnicas
- **MVC simplificado**: Model (estado) / View (render Canvas) / Controller (loop + systems)
- **Colisão preditiva (swept)**: Evita *tunneling* da bola em altas velocidades
- **IA determinística por nível**: Interceptação perfeita + erro aleatório + delay de reação + velocidade da raquete escalada
- **Zero assets externos**: Tudo gerado via código (Canvas 2D, Web Audio API)
- **TypeScript strict**: `noImplicitAny`, `strictNullChecks`, `noUncheckedIndexedAccess`
- **Build otimizado**: Vite + esbuild, hash nos assets, `dist/` pronto para static hosting

## 🚀 Deploy

### GitHub Pages
1. `npm run build`
2. Commit a pasta `dist/` ou configure GitHub Actions para build automático
3. Settings → Pages → Source: `gh-pages` branch ou `/docs` folder

### Netlify / Vercel
1. Conecte o repositório
2. Build command: `npm run build`
3. Output directory: `dist`
4. Deploy automático a cada push

## 📝 Licença
MIT — Livre para uso, estudo e modificação.
