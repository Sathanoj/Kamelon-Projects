# PONG Neon Arcade

> Pong single-player com IA em três níveis, feito para aprender game dev web — sem
> framework, sem assets, sem build pesado. O jogo inteiro ocupa 20,8 kB de JavaScript.

![Arena do PONG em jogo: raquetes neon, bola com trilha e placar 0–0](screenshot.webp)

| | |
|---|---|
| **Status** | publicado |
| **Stack** | TypeScript · Vite 5 · HTML5 Canvas · Web Audio API |
| **Site** | [sathanoj.github.io/pingpong](https://sathanoj.github.io/pingpong/) |
| **Código** | [github.com/Sathanoj/pingpong](https://github.com/Sathanoj/pingpong) |

## O que é

Uma arena de 800×500, duas raquetes, uma bola com trilha e partículas. Você joga
com **W/S** ou **↑/↓**; a IA ocupa o outro lado. Primeiro a 7 pontos vence.

Antes de começar, o menu define duas coisas: **dificuldade** (Fácil, Médio,
Impossível) e **velocidade da bola** (Lenta, Normal, Rápida — 5, 7 ou 9 px por
frame). A velocidade não muda durante a partida: é regra de jogo, não limitação.

## Decisões que valem nota

**Zero assets externos.** Não há imagem, fonte ou arquivo de áudio no repositório.
Raquetes e bola são `fillRect`/`arc` com `shadowBlur`; as partículas são um pool de
círculos com fade; os sons são osciladores (`square`, `triangle`, `sawtooth`) com
envelope de ganho. Resultado: o build inteiro dá **20,8 kB de JS (6,9 kB gzip)**.

**Colisão preditiva.** A 9 px por frame, um frame atrasado é distância suficiente
para a bola atravessar uma raquete de 12 px. Em vez de comparar só a posição atual,
a física projeta o instante do contato — o *tunneling* some e o jogo continua
estável em qualquer framerate.

**IA determinística.** Nada de machine learning, por decisão de escopo. Cada nível é
um trio de números: probabilidade de erro (50% / 25% / 5%), atraso de reação
(150 / 80 / 20 ms) e multiplicador de velocidade da raquete (0,5 / 0,7 / 1,0). O
efeito é legível: no Fácil você vê a raquete chegar atrasada e no lugar errado; no
Impossível ela quase sempre chega. O ponto tem que vir do ângulo.

**Separação que sobreviveu ao projeto.** `core/` (estado e loop), `entities/`
(raquete, bola, partícula), `systems/` (input, física, IA, partículas), `utils/`
(matemática, áudio, primitivas de canvas). Nenhuma dependência de runtime — só
TypeScript e Vite.

## O processo

O jogo foi construído com o [Motor Kamelon](https://github.com/Sathanoj/Kamelon) em
7 etapas, cada uma com prova registrada e validação humana antes da seguinte. A
documentação está versionada junto do código, em
[`docs/`](https://github.com/Sathanoj/pingpong/tree/main/docs):

- **BRD** — 9 requisitos funcionais, cada um com critério observável ("você verá…")
- **TRD** — stack, modelagem e os fluxos técnicos (loop, IA, física, áudio)
- **PLAN** — as etapas com critério de aceite
- **SESSION / CONTEXT_COMPACT** — o estado da sessão e o resumo decisório

## Como rodar

```bash
git clone https://github.com/Sathanoj/pingpong
cd pingpong
npm install
npm run dev          # http://localhost:5173
```

Build de produção:

```bash
npm run build        # dist/ estático, com base relativa
npm run preview      # serve dist/ em http://localhost:4173
```

## Por que mora em repositório próprio

Tem vida própria: deploy contínuo no GitHub Pages e um build que evolui sozinho.
Por isso o código mora em [Sathanoj/pingpong](https://github.com/Sathanoj/pingpong)
e aqui fica só a vitrine — este case study, o screenshot e o `meta.json`.
