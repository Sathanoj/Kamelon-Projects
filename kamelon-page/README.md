# 🦎 Kamelon Page

Landing page oficial do **motor Kamelon** — a porta de entrada do produto. Construída com o próprio motor: o processo completo (BRD, TRD, PLAN, SESSION) vive em [`docs/`](https://github.com/Sathanoj/kamelon-page/tree/main/docs) no repositório do projeto.

![Screenshot da landing page](screenshot.webp)

| | |
|---|---|
| **Status** | Publicado — v0.1 |
| **Código** | [github.com/Sathanoj/kamelon-page](https://github.com/Sathanoj/kamelon-page) |
| **Site** | [sathanoj.github.io/kamelon-page](https://sathanoj.github.io/kamelon-page/) |
| **Stack** | React 18 · TypeScript · Vite 6 · CSS puro |

## O problema

O motor Kamelon se explica em quatro estados (Setup → Análise → Planejamento → Execução), mas isso é difícil de transmitir num README. Faltava uma porta de entrada que despertasse curiosidade, ensinasse o fluxo em segundos e mostrasse projetos reais — para desenvolvedores, empresas e curiosos.

## A solução

Uma página única que funciona como funil: **hero** (o que é) → **como funciona** (os 4 estados) → **instalação** (comando copiável para Windows e Linux) → **projetos** (prova social) → **contato**.

## Decisões que valem nota

- **Tema camaleão sem biblioteca.** A matiz global da página é uma CSS custom property dirigida por um único hook (`useChameleon`): acompanha o scroll, reage ao hover e gira sozinha após inatividade. Nada de framer-motion — o efeito é interpolado no próprio CSS.
- **i18n caseiro.** Um provider com dois dicionários (`pt.json`, `en.json`), detecção do idioma do navegador e persistência da escolha. Conteúdo nunca duplicado em páginas separadas.
- **Conteúdo separado da apresentação.** O grid de projetos não tem texto hardcoded: ele lê `projects.generated.json`, um snapshot gerado a partir dos `meta.json` da galeria [Kamelon-Projects](https://github.com/Sathanoj/Kamelon-Projects) — nome, tagline PT/EN, repositório, site e screenshot. Adicionar um projeto é editar a vitrine e rodar `npm run projects:sync`.
- **Zero backend.** Build estático com caminhos relativos (`base: './'`), publicável em qualquer host estático.

## Como rodar

```bash
git clone https://github.com/Sathanoj/kamelon-page.git
cd kamelon-page
npm install
npm run dev      # http://localhost:5173
```

Build de produção: `npm run build` (type-check + bundle em `dist/`).

## Por que aqui na galeria

A página é um projeto com vida própria (deploy, evolução junto ao produto), então mora em **repositório separado** — conforme a regra da coleção. Aqui ela entra como **entrada de vitrine**: este case study, o screenshot e o `meta.json`, que alimenta o índice do site.
