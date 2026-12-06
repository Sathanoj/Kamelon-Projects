# 🦎 Kamelon Projects — Exemplos construídos com o Motor Kamelon

Coleção **selecionada** de projetos construídos com o [Motor Kamelon](https://github.com/Sathanoj/Kamelon) — o protocolo de engenharia que guia agentes de IA do escopo ao código.

Cada exemplo inclui o **processo completo**: a pasta `docs/` (BRD, TRD, PLAN, SESSION) e o motor embutido — você vê *como* a IA construiu, além do resultado.

## Exemplos

| Exemplo | O que é | Stack | Como rodar |
|---------|---------|-------|------------|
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
- Um exemplo ganha **repositório próprio separado** quando passa a ter vida própria (deploy em produção, usuários, evolução séria) — e é linkado aqui.

## Criar um novo exemplo

1. `mkdir meu-exemplo` e instale o motor dentro (instruções no [README do Kamelon](https://github.com/Sathanoj/Kamelon#instalação)):
   - Linux/macOS: `bash <(curl -fsSL https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.sh)` na pasta do exemplo
   - Windows (PowerShell): `irm https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.ps1 | iex`
2. Abra o OpenCode / Claude Code / Copilot na pasta e diga: **"Inicie o Kamelon"**
3. Ao finalizar, adicione à tabela acima e abra um pull request.