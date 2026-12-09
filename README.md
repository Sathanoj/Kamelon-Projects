# 🦎 Kamelon Projects — Exemplos construídos com o Motor Kamelon

Coleção **selecionada** de projetos construídos com o [Motor Kamelon](https://github.com/Sathanoj/Kamelon) — o protocolo de engenharia que guia agentes de IA do escopo ao código.

Cada projeto inclui o **processo completo**: a pasta `docs/` (BRD, TRD, PLAN, SESSION) versionada junto do código — você vê *como* a IA construiu, além do resultado. Os case studies aqui resumem o que importa.

## Destaque

[![Kamelon Page — landing page do motor](kamelon-page/screenshot.webp)](kamelon-page/) [![PONG Neon Arcade](pingpong/screenshot.webp)](pingpong/)

**Kamelon Page** — a landing page do motor, construída com o próprio motor. Bilíngue (PT/EN), tema que muda de cor com o scroll e zero backend. → [site](https://sathanoj.github.io/kamelon-page/) · [case study](kamelon-page/) · [código](https://github.com/Sathanoj/kamelon-page)

**PONG Neon Arcade** — Pong single-player com IA em três níveis e visual neon, sem um único asset externo. 20,8 kB de JavaScript para o jogo inteiro. → [jogar](https://sathanoj.github.io/pingpong/) · [case study](pingpong/) · [código](https://github.com/Sathanoj/pingpong)

## Exemplos

| Exemplo | O que é | Stack | Onde |
|---------|---------|-------|------|
| [kamelon-page](kamelon-page/) | Landing page oficial do motor — bilíngue, tema camaleão | React, TypeScript, Vite | [site](https://sathanoj.github.io/kamelon-page/) · [código](https://github.com/Sathanoj/kamelon-page) |
| [pingpong](pingpong/) | Pong neon arcade single-player — IA em 3 níveis, 7 pontos | TypeScript, Vite, HTML5 Canvas | [jogar](https://sathanoj.github.io/pingpong/) · [código](https://github.com/Sathanoj/pingpong) |

## Como rodar um projeto

Cada projeto tem repositório próprio, com as instruções no README dele:

```bash
git clone https://github.com/Sathanoj/kamelon-page    # ou o repo do projeto
cd kamelon-page
npm install && npm run dev
```

Aqui nesta galeria ficam só as vitrines: `README.md` (case study),
`screenshot.webp` e `meta.json`. Código e versão publicada estão nos links acima.

## O que a coleção seleciona

- **Subir para aqui = escolha deliberada** — só projetos que mostram o poder do motor (não é o workspace de tudo).
- Um projeto ganha **repositório próprio separado** quando passa a ter vida própria (deploy em produção, usuários, evolução séria). Nesse caso ele entra aqui como **entrada de vitrine** — `README.md` (case study), `screenshot.webp` e `meta.json` — em vez de cópia do código, que mora no repositório dele.

## Criar um novo projeto

1. Crie o projeto em uma pasta própria e instale o motor nela (instruções no [README do Kamelon](https://github.com/Sathanoj/Kamelon#instalação)):
   - Linux/macOS: `bash <(curl -fsSL https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.sh)`
   - Windows (PowerShell): `irm https://raw.githubusercontent.com/Sathanoj/Kamelon/main/install.ps1 | iex`
2. Abra o OpenCode / Claude Code / Copilot na pasta e diga: **"Inicie o Kamelon"**
3. Quando o projeto tiver vida própria (build, deploy), crie o repositório dele e registre a vitrine aqui:
   ```bash
   kprojects new meu-projeto --dir ../meu-projeto
   # preencher tagline/stack, salvar screenshot.webp e escrever o case study
   kprojects check
   ```
4. Adicione a linha na tabela acima e abra um pull request.

## Ferramentas

[`tools/kprojects.mjs`](tools/kprojects.mjs) — CLI local (zero dependências) que lista os projetos, mostra o que está pendente de push e quando a vitrine ficou atrás do projeto, e valida cada `meta.json`. Instalação, contrato do `meta.json` e fluxo de migração em [tools/README.md](tools/README.md).

## Licença

[MIT](LICENSE) © 2026 Jonathas Menezes