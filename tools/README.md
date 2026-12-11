# kprojects

CLI local para manter a galeria em dia. Zero dependências, zero servidor, zero
token: roda na sua máquina e conversa com o `git` que você já usa.

## Por que existe

Cada projeto vive no **próprio repositório** — build, deploy e releases
independentes. Aqui fica só a vitrine:

```
kamelon-projects/
├── kamelon-page/        vitrine: README.md + screenshot.webp + meta.json
├── pingpong/            vitrine: README.md + screenshot.webp + meta.json
└── tools/kprojects.mjs  esta CLI
```

O custo desse desenho é lembrar de N repositórios. Esta CLI reduz isso a um
comando — e, mais importante, mostra quando a **vitrine ficou para trás** do
projeto.

## Instalação

```bash
ln -sf "$PWD/tools/kprojects.mjs" ~/.local/bin/kprojects
```

`~/.local/bin` já está no `PATH`. Se preferir um alias, rode da raiz do repo:

```bash
alias kp="$PWD/tools/kprojects.mjs"
```

A CLI descobre os clones pelo `remote` do git a partir do **pai da galeria**. Por
isso a convenção: galeria e projetos irmãos dentro de uma árvore só deles —
nada de espalhar repositório no meio da pasta de projetos pessoais.

## Uso

```
kprojects                       estado de todos os projetos
kprojects status --net          idem, checando o site/releases por HTTP
kprojects sync                  git fetch em tudo e depois o status
kprojects push [id…]            envia os commits pendentes de cada repositório
kprojects push -y --dry-run     mostra o plano sem tocar em nada
kprojects clone [id…]           clona os projetos que faltam no disco
kprojects check                 valida meta.json e arquivos da vitrine
kprojects new <id>              cria uma entrada de vitrine nova
kprojects open <id>             abre o repositório no navegador
kprojects open <id> --site      abre o site publicado
kprojects open <id> --release   abre a página de releases
```

`status` responde três perguntas por linha: **tenho o repo local?** (branch,
sync, árvore limpa), **o que está pendente de push?** e **a vitrine está
desatualizada?** (`revisar Nd` = o projeto tem commits depois do último commit
da pasta da vitrine).

## Como ele acha os projetos

Não há configuração. Para cada pasta da galeria com `meta.json`, a CLI procura um
repositório git cujo `remote.origin.url` corresponda ao campo `repo` — e aí
descobre a pasta local sozinha. Ordem de tentativa:

1. `meta.localDir` (relativo à galeria)
2. `projects.local.json`
3. `<workspace>/<id>`, `<galeria>/<id>` e o `name` do meta
4. varredura da galeria e do workspace comparando remotes

Projeto em outro disco? Crie `projects.local.json` (gitignored):

```json
{
  "meu-projeto": "/caminho/do/projeto"
}
```

Convenção recomendada: clones **irmãos da galeria**, todos dentro de uma árvore
dedicada — assim a CLI não varre a pasta de projetos pessoais e a galeria não
acumula `.gitignore` e ruído no `git status`.

## Segurança do push

`kprojects push` nunca é um "push cego":

- envia **só commits** — arquivo não commitado continua no disco e não bloqueia o
  push (a CLI avisa quantos ficaram de fora); use `--require-clean` para exigir
  árvore limpa;
- **não** envia se estiver atrás do remoto (nada de force, nada de rewrite);
- mostra o plano e pede confirmação (`-y` pula);
- envia a **galeria por último**, depois dos projetos.

Cada projeto pode estar em um remoto diferente; a autenticação é a mesma do git
do dia a dia, inclusive o prompt de credencial.

## Contrato do `meta.json`

Obrigatórios: `id`, `name`, `repo`. O `id` é um slug e precisa ser igual ao nome
da pasta.

| campo | tipo | para quê |
|---|---|---|
| `id` | string | identificador/slug (igual à pasta) |
| `name` | string | nome exibido |
| `tagline` | string | uma linha de descrição |
| `taglineEn` | string | a mesma linha em inglês (a grade da landing é bilíngue) |
| `status` | `published` \| `wip` \| `archived` | maturidade |
| `repo` | URL | repositório do código |
| `site` | URL | versão jogável/navegável (web) |
| `releases` | `{ url, latest }` | binários (`.exe`, `.appimage`, `.dmg`) |
| `screenshot` | string | arquivo local da imagem de vitrine |
| `stack` | string[] | tecnologias |
| `highlights` | string[] | o que vale nota |

Exemplo com releases (jogo de desktop):

```json
{
  "id": "meu-jogo",
  "name": "Meu Jogo",
  "tagline": "Arcade em pixel art feito com o motor",
  "taglineEn": "Pixel-art arcade built with the engine",
  "status": "published",
  "repo": "https://github.com/Sathanoj/meu-jogo",
  "releases": {
    "url": "https://github.com/Sathanoj/meu-jogo/releases",
    "latest": "v1.2.0"
  },
  "screenshot": "screenshot.webp",
  "stack": ["Python", "Pygame"],
  "highlights": ["Gerado por IA com validação humana em cada etapa"]
}
```

`kprojects check` aponta erro para o que quebra a vitrine (JSON inválido, `id`
fora da pasta, repo duplicado, screenshot ausente, remote local diferente do
`meta.json`) e aviso para o que a deixa fraca (sem `tagline`, sem `site` nem
`releases`, repo sem clone local).

## Fluxo típico

Projeto ganhou vida própria (deploy, usuário, evolução séria):

```bash
kprojects new meu-projeto --dir ../meu-projeto     # ou --repo <url>
# escrever o case study, salvar screenshot.webp
kprojects check
git add meu-projeto && git commit -m "feat(gallery): adiciona meu-projeto"
kprojects push
```

Manutenção semanal:

```bash
kprojects sync      # busca o que mudou no mundo
kprojects status    # quem está pendente, quem está atrás, vitrine desatualizada
kprojects push      # envia os commits pendentes, com plano e confirmação
```
