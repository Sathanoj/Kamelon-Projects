# BRD — Documento de Requisitos de Negócio

## Visão Geral
Jogo **Pong clássico** para fins de **aprendizado de desenvolvimento de jogos web**. Um jogador humano enfrenta uma IA com **3 níveis de dificuldade selecionáveis**. Estilo visual **neon/arcade** com glow e partículas. Roda no navegador via **Vite + TypeScript + HTML5 Canvas**, deploy estático (GitHub Pages, Netlify, Vercel).

## Escopo MVP
- Loop de jogo completo: 2 raquetes, bola, colisão, pontuação, vitória
- Menu inicial com seleção de **dificuldade da IA** (Fácil / Médio / Impossível) e **velocidade da bola**
- Controles: teclado **W/S** (jogador 1) ou **Setas ↑/↓** (jogador 1 — opção única)
- IA determinística por nível: Fácil erra muito, Médio erra pouco, Impossível não erra
- Regra de vitória: **primeiro a 7 pontos**, velocidade da bola **fixa** durante a partida (configurável antes de iniciar)
- Tela de *Game Over* com placar final e opção de reiniciar
- Estilo **neon/arcade**: cores vibrantes, glow, partículas simples em colisões
- Build: `npm run build` → pasta `dist/` pronta para deploy estático

## Fora de Escopo (Não-Objetivos)
- Multiplayer online / rede (qualquer conexão entre dispositivos)
- IA avançada / machine learning (oponentes que aprendem)
- Persistência de high scores / saves entre sessões
- Editor de níveis / customização de arena / power-ups
- Suporte a gamepad/joystick
- Modo 2 jogadores humanos local
- PWA / service worker / offline

## Requisitos Funcionais

| ID | Requisito | Critério Observável (como você verá) | Prioridade |
|----|-----------|--------------------------------------|------------|
| RF01 | Menu inicial com opções | Ao abrir o jogo, você verá uma tela com: título "PONG", botão "Iniciar", seletor de dificuldade (Fácil/Médio/Impossível), seletor de velocidade da bola (ex.: Lenta/Normal/Rápida) | Alta |
| RF02 | Loop de jogo jogável | Após clicar "Iniciar", você verá: arena neon, 2 raquetes, bola, placar (0-0), bola em movimento, raquete do jogador respondendo a W/S ou Setas | Alta |
| RF03 | IA com 3 níveis | Selecionando "Fácil", a IA erra ~60% das bolas; "Médio" erra ~20%; "Impossível" nunca erra (rastreia a bola perfeitamente) | Alta |
| RF04 | Velocidade da bola configurável | No menu, ao escolher "Lenta/Normal/Rápida", a velocidade inicial da bola muda proporcionalmente (ex.: 4/6/8 px/frame) | Alta |
| RF05 | Colisão e pontuação | Bola rebate nas raquetes e paredes superior/inferior; ao passar da raquete, ponto do oponente; placar atualiza em tempo real | Alta |
| RF06 | Vitória a 7 pontos | Quando um lado atinge 7 pontos, o jogo para e mostra tela de Game Over | Alta |
| RF07 | Tela de Game Over | Exibe "VITÓRIA" ou "DERROTA", placar final (ex.: 7-3), botão "Jogar Novamente" (volta ao menu) e "Sair" (recarrega menu) | Alta |
| RF08 | Estilo neon/arcade | Fundo escuro, raquetes/bola com cores neon (ciano/magenta/amarelo), glow via `shadowBlur`, partículas curtas ao rebater | Alta |
| RF09 | Build para deploy estático | `npm run build` gera pasta `dist/` com `index.html`, `assets/*.js`, `assets/*.css` — pronta para GitHub Pages/Netlify/Vercel | Alta |

## Regras de Negócio

| ID | Regra |
|----|-------|
| RN01 | A IA **nunca** usa machine learning — apenas lógica determinística por nível |
| RN02 | Velocidade da bola **não aumenta** durante a partida (fixa conforme configuração pré-jogo) |
| RN03 | Controles: **W/S** OU **Setas ↑/↓** (não ambos simultaneamente; escolha única no código) |
| RN04 | Jogo **single-player only** — não há modo 2P local nem online |
| RN05 | Sem persistência — ao fechar a aba, progresso é perdido |
| RN06 | Partículas e glow são **puramente visuais** — não afetam gameplay |

## Fluxos Principais
1. **Início → Menu** → Usuário escolhe dificuldade + velocidade → Clica "Iniciar"
2. **Jogo** → Loop: input → update (IA + física) → render (neon + partículas) → checa vitória
3. **Fim** → Tela Game Over → "Jogar Novamente" volta ao Menu / "Sair" recarrega Menu