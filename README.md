# 🦎 Kamelon Projects — Exemplos construídos com o Motor Kamelon

Coleção **selecionada** de projetos construídos com o [Motor Kamelon](https://github.com/Sathanoj/Kamelon) — o protocolo de engenharia que guia agentes de IA do escopo ao código.

Cada exemplo inclui o **processo completo**: a pasta `docs/` (BRD, TRD, PLAN, SESSION) — você vê *como* a IA construiu, além do resultado.

## Destaque

[![Kamelon Page — landing page do motor](kamelon-page/screenshot.webp)](kamelon-page/)

**Kamelon Page** — a landing page do motor, construída com o próprio motor. Bilíngue (PT/EN), tema que muda de cor com o scroll e zero backend. → [site](https://sathanoj.github.io/kamelon-page/) · [case study](kamelon-page/) · [código](https://github.com/Sathanoj/kamelon-page)

## Exemplos

| Exemplo | O que é | Stack | Como rodar |
|---------|---------|-------|------------|
| [kamelon-page](kamelon-page/) | Landing page oficial do motor — bilíngue, tema camaleão | React, TypeScript, Vite | [site](https://sathanoj.github.io/kamelon-page/) · [código](https://github.com/Sathanoj/kamelon-page) |
| [pingpong](pingpong/) | Pong neon arcade single-player, IA em 3 níveis | TypeScript, Vite, HTML5 Canvas | `cd pingpong && npm install && npm run dev` |

## Como rodar um exemplo

```bash
git clone https://github.com/Sathanoj/kamelon-projects.git
cd kamelon-projects
cd pingpong && npm install && npm run dev    # abre no navegador
```

## Baixar só um exemplo (sem clonar o repo todo)

Cada exemplo é uma subpasta navegável. Para baixar apenas um deles em `.zip`:

1. Copie o link do exemplo (ex.: `https://github.com/Sathanoj/kamelon-projects/tree/main/pingpong`)
2. Cole em <https://download-directory.github.io/> e baixe

## O que a coleção seleciona

- **Subir para aqui = escolha deliberada** — só projetos que mostram o poder do motor (não é o workspace de tudo).
- Um exemplo ganha **repositório próprio separado** quando passa a ter vida própria (deploy em produção, usuários, evolução séria). Nesse caso ele entra aqui como **entrada de vitrine** — `README.md` (case study), `screenshot.webp` e `meta.json` — em vez de cópia do código, que mora no repositório dele.

## Criar um novo exemplo

1. `mkdir meu-exemplo` e instale o motor dentro (instruções no [README do Kamelon](https://github.com/Sathanoj/Kamelon#instalação)):
   - Linux/macOS: `bash <(curl -fsSL https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.sh)` na pasta do exemplo
   - Windows (PowerShell): `irm https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.ps1 | iex`
2. Abra o OpenCode / Claude Code / Copilot na pasta e diga: **"Inicie o Kamelon"**
3. Ao finalizar, adicione à tabela acima e abra um pull request.

## Ferramentas

[`tools/kprojects.mjs`](tools/kprojects.mjs) — CLI local (zero dependências) que lista os projetos, mostra o que está pendente de push e quando a vitrine ficou atrás do projeto, e valida cada `meta.json`. Instalação, contrato do `meta.json` e fluxo de migração em [tools/README.md](tools/README.md).

## Licença

[MIT](LICENSE) © 2026 Jonathas Menezes