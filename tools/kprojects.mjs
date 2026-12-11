#!/usr/bin/env node
/**
 * kprojects — CLI local da galeria Kamelon Projects.
 *
 * Princípio: um projeto = um repositório próprio. Esta galeria guarda apenas a
 * vitrine (README de case study + screenshot + meta.json). Onde o código mora é
 * descoberto pelo remote do git, então não existe config para manter.
 *
 *   kprojects [status]         estado de todos os projetos
 *   kprojects sync             git fetch em tudo e depois mostra o status
 *   kprojects push [id…]       envia os commits pendentes de cada repositório
 *   kprojects clone [id…]      clona os projetos que ainda não estão no disco
 *   kprojects check            valida meta.json e os arquivos da vitrine
 *   kprojects new <id>         cria uma entrada de vitrine nova
 *   kprojects open <id>        abre repositório, site ou releases
 *
 * Zero dependências. Node 18+.
 */

import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..'); // raiz da galeria
const WORKSPACE = dirname(ROOT); // onde os repos dos projetos podem morar
const GALLERY_ID = basename(ROOT);

/* ───────────────────────────── terminal ───────────────────────────── */

const TTY = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const esc = (n) => (s) => (TTY ? `\u001b[${n}m${s}\u001b[0m` : String(s));
const red = esc(31);
const green = esc(32);
const yellow = esc(33);
const cyan = esc(36);
const gray = esc(90);
const bold = esc(1);
const dim = esc(2);

const plain = (s) => String(s).replace(/\u001b\[[0-9;]*m/g, '');
const width = (s) => plain(s).length;
const padR = (s, n) => String(s) + ' '.repeat(Math.max(0, n - width(s)));
const trunc = (s, n) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s));

/* ───────────────────────────── processos ──────────────────────────── */

function sh(cmd, args, cwd) {
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  return {
    ok: r.status === 0,
    status: r.status,
    out: (r.stdout ?? '').trim(),
    err: (r.stderr ?? '').trim(),
  };
}

/** Saída de um comando git, ou null se ele falhar. */
function git(cwd, ...args) {
  const r = sh('git', args, cwd);
  return r.ok ? r.out : null;
}

const isRepo = (dir) => existsSync(join(dir, '.git'));

const remoteOf = (dir) => git(dir, 'config', '--get', 'remote.origin.url') ?? '';

/* ───────────────────────────── metadados ──────────────────────────── */

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function listEntries() {
  let names = [];
  try {
    names = readdirSync(ROOT, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
      .map((d) => d.name);
  } catch {
    /* raiz ilegível */
  }

  const entries = [];
  for (const dir of names) {
    if (!existsSync(join(ROOT, dir, 'meta.json'))) continue;
    entries.push({ dir, meta: readJson(join(ROOT, dir, 'meta.json')) });
  }
  return entries;
}

/** Overrides por máquina (gitignored): { "id": "pasta" | { "dir": "pasta" } }. */
function localConfig() {
  return readJson(join(ROOT, 'projects.local.json')) ?? {};
}

function cleanRepoUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  const isUrl = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
  const isScp = /^[\w.-]+@[\w.-]+:/.test(raw);
  if (!isUrl && !isScp) return raw.replace(/\/+$/, ''); // caminho local: não mexe
  return raw
    .replace(/^git@([^:]+):/, 'https://$1/')
    .replace(/^ssh:\/\/git@/, 'https://')
    .replace(/\/\/[^/@]+@/, '//') // remove usuário/token embutido na URL
    .replace(/\.git$/, '')
    .replace(/\/+$/, '');
}

/** Forma comparável (minúscula, sem `.git`, sem credenciais). */
function normalizeRepo(url) {
  return cleanRepoUrl(url).toLowerCase();
}

/**
 * Acha a pasta local de um projeto sem configuração: tenta aliases óbvios e,
 * se falhar, varre a galeria e o workspace procurando um repo cujo remote
 * seja o mesmo `repo` do meta.json.
 */
function resolveLocalDir(entry, cfg = localConfig()) {
  const meta = entry.meta ?? {};
  const key = meta.id ?? entry.dir;
  const candidates = [];

  if (meta.localDir) candidates.push(resolve(ROOT, meta.localDir));

  const override = cfg[key] ?? cfg[entry.dir];
  if (override) {
    candidates.push(resolve(ROOT, typeof override === 'string' ? override : override.dir));
  }

  for (const base of [WORKSPACE, ROOT]) {
    for (const alias of [entry.dir, meta.id, meta.name]) {
      if (alias) candidates.push(join(base, alias));
    }
  }

  for (const dir of candidates) {
    if (isRepo(dir)) return dir;
  }

  const wanted = normalizeRepo(meta.repo);
  if (!wanted) return null;

  for (const base of [ROOT, WORKSPACE]) {
    let kids = [];
    try {
      kids = readdirSync(base, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const kid of kids) {
      if (!kid.isDirectory() || kid.name.startsWith('.')) continue;
      const dir = join(base, kid.name);
      if (resolve(dir) === ROOT || !isRepo(dir)) continue;
      if (normalizeRepo(remoteOf(dir)) === wanted) return dir;
    }
  }
  return null;
}

/* ───────────────────────────── estado git ─────────────────────────── */

function repoStatus(dir) {
  const branch = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD') || '';
  const upstream = git(dir, 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}');

  const dirty = (git(dir, 'status', '--porcelain') ?? '').split('\n').filter(Boolean).length;

  let ahead = 0;
  let behind = 0;
  let counted = false;
  if (upstream) {
    const lr = git(dir, 'rev-list', '--left-right', '--count', `${upstream}...HEAD`);
    if (lr) {
      const [b, a] = lr.split(/\s+/).map(Number);
      behind = b;
      ahead = a;
      counted = true;
    }
  }

  const [hash = '—', date = '', subject = ''] = (
    git(dir, 'log', '-1', '--format=%h%x09%ad%x09%s', '--date=short') ?? ''
  ).split('\t');

  return {
    dir,
    branch: branch === 'HEAD' ? 'detached' : branch || '(sem commit)',
    upstream: upstream || null,
    ahead,
    behind,
    counted,
    dirty,
    hash,
    date,
    subject,
    remote: remoteOf(dir),
  };
}

const dayDiff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000);

function vitrineInfo(entry) {
  const files = ['README.md'];
  if (entry.meta?.screenshot) files.push(entry.meta.screenshot);
  const missing = files.filter((f) => !existsSync(join(ROOT, entry.dir, f)));
  const date = git(ROOT, 'log', '-1', '--format=%ad', '--date=short', '--', entry.dir) || '';
  return { date, missing };
}

/**
 * Junta as três fontes: entradas da vitrine, repos presentes na galeria sem
 * entrada e a própria galeria (para o push não esquecer dela).
 */
function collect() {
  const cfg = localConfig();
  const rows = [];

  for (const entry of listEntries()) {
    const local = resolveLocalDir(entry, cfg);
    rows.push({
      key: entry.meta?.id ?? entry.dir,
      dir: entry.dir,
      meta: entry.meta,
      local,
      status: local ? repoStatus(local) : null,
      vitrine: vitrineInfo(entry),
      origin: 'entry',
    });
  }

  const known = new Set(rows.filter((r) => r.local).map((r) => resolve(r.local)));
  let kids = [];
  try {
    kids = readdirSync(ROOT, { withFileTypes: true });
  } catch {
    /* ignora */
  }
  for (const kid of kids) {
    if (!kid.isDirectory() || kid.name.startsWith('.')) continue;
    const dir = join(ROOT, kid.name);
    if (!isRepo(dir) || known.has(resolve(dir))) continue;
    rows.push({
      key: kid.name,
      dir: kid.name,
      meta: null,
      local: dir,
      status: repoStatus(dir),
      vitrine: null,
      origin: 'unindexed',
    });
  }

  rows.push({
    key: GALLERY_ID,
    dir: '.',
    meta: { name: 'galeria' },
    local: ROOT,
    status: repoStatus(ROOT),
    vitrine: null,
    origin: 'gallery',
  });

  return rows;
}

/* ───────────────────────────── células ────────────────────────────── */

function syncCell(st) {
  if (!st) return gray('—');
  if (!st.upstream) return yellow('sem upstream');
  if (!st.counted) return gray('—');
  if (st.ahead === 0 && st.behind === 0) return green('ok');
  const parts = [];
  if (st.ahead) parts.push(green(`↑${st.ahead}`));
  if (st.behind) parts.push(red(`↓${st.behind}`));
  return parts.join(' ');
}

function workCell(st) {
  if (!st) return gray('—');
  return st.dirty === 0 ? green('limpo') : yellow(`${st.dirty} arq`);
}

function vitrineCell(row) {
  if (row.origin === 'gallery') return gray('—');
  if (row.origin === 'unindexed') return yellow('não indexado');

  const v = row.vitrine;
  if (v.missing.length) return red(`falta ${v.missing.join(', ')}`);
  if (!row.local) return yellow('sem pasta');
  if (!v.date) return yellow('sem commit');

  const delta = dayDiff(row.status.date, v.date);
  if (Number.isFinite(delta) && delta > 0) return yellow(`revisar ${delta}d`);
  return green('ok');
}

function commitCell(st) {
  if (!st || !st.date) return gray('—');
  return `${gray(st.date)} ${cyan(st.hash)} ${trunc(st.subject, 40)}`;
}

function renderStatus(rows, flags) {
  const withNet = flags.has('net');
  const headers = ['PROJETO', 'BRANCH', 'SYNC', 'WORK', 'VITRINE'];
  if (withNet) headers.push('HTTP');
  headers.push('ÚLTIMO COMMIT');

  const cells = rows.map((row) => {
    const cols = [
      row.origin === 'gallery' ? bold(cyan(row.key)) : row.key,
      row.status && row.status.branch === 'detached'
        ? yellow('detached')
        : row.status?.branch ?? gray('—'),
      syncCell(row.status),
      workCell(row.status),
      vitrineCell(row),
    ];
    if (withNet) {
      const code = row.net;
      cols.push(
        code === undefined || code === null
          ? gray('—')
          : code === 200
            ? green('200')
            : red(String(code)),
      );
    }
    cols.push(commitCell(row.status));
    return cols;
  });

  const widths = headers.map((h, i) =>
    Math.max(width(h), ...cells.map((c) => width(c[i] ?? ''))),
  );

  console.log('');
  console.log(`  ${dim(ROOT)}`);
  console.log('');
  console.log('  ' + headers.map((h, i) => bold(padR(h, widths[i]))).join('  '));
  console.log('  ' + widths.map((n) => gray('─'.repeat(n))).join('  '));
  for (const line of cells) {
    console.log(
      '  ' +
        line
          .map((c, i) => (i === line.length - 1 ? String(c ?? '') : padR(String(c ?? ''), widths[i])))
          .join('  '),
    );
  }

  const entries = rows.filter((r) => r.origin === 'entry');
  const pending = entries.filter((r) => r.status && (r.status.ahead > 0 || !r.status.upstream));
  const dirty = rows.filter((r) => r.status && r.status.dirty > 0);
  const review = entries.filter((r) => {
    if (!r.local || !r.vitrine?.date) return false;
    const delta = dayDiff(r.status.date, r.vitrine.date);
    return Number.isFinite(delta) && delta > 0;
  });
  const unindexed = rows.filter((r) => r.origin === 'unindexed');

  console.log('');
  const bits = [`${entries.length} projeto(s)`];
  if (pending.length) bits.push(yellow(`${pending.length} com push pendente`));
  if (dirty.length) bits.push(yellow(`${dirty.length} com árvore suja`));
  if (review.length) bits.push(yellow(`${review.length} vitrine a revisar`));
  if (unindexed.length) bits.push(yellow(`${unindexed.length} repo sem vitrine`));
  console.log('  ' + bits.join(gray(' · ')));

  if (unindexed.length) {
    console.log(
      `  ${gray('→')} criar entrada: ${cyan(`kprojects new ${unindexed[0].dir}`)}`,
    );
  }
}

/* ──────────────────────────── rede (opt-in) ───────────────────────── */

async function httpStatus(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(8000),
      });
      return res.status;
    } catch {
      if (method === 'GET') return 'erro';
    }
  }
  return 'erro';
}

/* ───────────────────────────── comandos ──────────────────────────── */

async function cmdStatus(flags) {
  const rows = collect();
  if (flags.has('net')) {
    await Promise.all(
      rows.map(async (row) => {
        const url = row.meta?.site ?? row.meta?.releases?.url;
        row.net = url ? await httpStatus(url) : null;
      }),
    );
  }
  renderStatus(rows, flags);
}

function cmdSync(flags) {
  const targets = [];
  for (const entry of listEntries()) {
    const dir = resolveLocalDir(entry);
    if (dir) targets.push([entry.meta?.id ?? entry.dir, dir]);
  }
  targets.push([GALLERY_ID, ROOT]);

  console.log('');
  for (const [label, dir] of targets) {
    const r = sh('git', ['fetch', '--prune', '--quiet'], dir);
    const mark = r.ok ? green('✓') : red('✗');
    const detail = r.ok ? gray('fetch ok') : red(r.err.split('\n')[0] ?? 'falhou');
    console.log(`  ${mark} ${padR(label, 18)} ${detail}`);
    if (!r.ok) process.exitCode = 1;
  }
  return cmdStatus(flags);
}

async function confirm(question) {
  if (!process.stdin.isTTY) {
    console.log(gray('  (sem terminal interativo — seguindo)'));
    return true;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`  ${question} [s/N] `)).trim().toLowerCase();
  rl.close();
  return ['s', 'sim', 'y', 'yes'].includes(answer);
}

async function cmdPush(positional, flags) {
  const only = new Set(positional);
  const rows = collect().filter((r) => (only.size === 0 ? true : only.has(r.key) || only.has(r.dir)));

  if (only.size && rows.length !== only.size) {
    const found = new Set(rows.flatMap((r) => [r.key, r.dir]));
    const missing = [...only].filter((k) => !found.has(k));
    console.error(red(`projeto desconhecido: ${missing.join(', ')}`));
    process.exitCode = 1;
    return;
  }

  const plan = [];
  const skipped = [];

  for (const row of rows) {
    const st = row.status;
    if (!row.local || !st) {
      skipped.push([row, 'sem pasta local']);
      continue;
    }
    if (!st.remote) {
      skipped.push([row, 'sem remoto configurado']);
      continue;
    }
    if (st.branch === 'detached') {
      skipped.push([row, 'HEAD destacado']);
      continue;
    }
    // Árvore suja não impede o push: o git só envia commits, e os arquivos não
    // commitados ficam no disco. `--require-clean` restaura o bloqueio antigo.
    if (st.dirty > 0 && flags.has('require-clean')) {
      skipped.push([row, `${st.dirty} arquivo(s) não commitado(s)`]);
      continue;
    }
    if (st.behind > 0) {
      skipped.push([row, `atrás do remoto (${st.behind}) — rode git pull`]);
      continue;
    }
    if (st.upstream && st.ahead === 0) {
      skipped.push([row, 'nada para enviar']);
      continue;
    }
    plan.push(row);
  }

  // a galeria por último: o commit da vitrine chega depois dos projetos
  plan.sort((a, b) => (a.origin === 'gallery' ? 1 : 0) - (b.origin === 'gallery' ? 1 : 0));

  if (!plan.length) {
    console.log('');
    console.log(`  ${green('nada para enviar')} — ${skipped.length} repositório(s) em dia ou bloqueado(s).`);
    for (const [row, why] of skipped) console.log(`  ${gray('·')} ${row.key} ${gray(`(${why})`)}`);
    return;
  }

  console.log('');
  console.log(`  ${bold('vai enviar')}`);
  for (const row of plan) {
    const target = row.status.upstream
      ? row.status.upstream
      : `origin/${row.status.branch} (novo upstream)`;
    const count = row.status.upstream
      ? row.status.ahead
      : Number(git(row.local, 'rev-list', '--count', 'HEAD') ?? '?');
    const dirtyNote =
      row.status.dirty > 0 ? gray(` · ${row.status.dirty} arq. ficam de fora`) : '';
    console.log(`  ${green('↑')} ${padR(row.key, 18)} ${gray(`${count} commit(s) → ${target}`)}${dirtyNote}`);
  }
  if (skipped.length) {
    console.log('');
    console.log(`  ${bold('vai pular')}`);
    for (const [row, why] of skipped) console.log(`  ${gray('·')} ${padR(row.key, 18)} ${gray(why)}`);
  }

  const dirtyInPlan = plan.filter((row) => row.status.dirty > 0);
  if (dirtyInPlan.length) {
    console.log('');
    console.log(
      `  ${yellow('!')} ${dirtyInPlan.map((r) => r.key).join(', ')}: ` +
        gray('arquivos não commitados continuam só no disco (o push envia commits).'),
    );
  }

  if (flags.has('dry-run')) {
    console.log('');
    console.log(gray('  (--dry-run: nada foi enviado)'));
    return;
  }

  console.log('');
  const go = flags.has('yes') || (await confirm('enviar?'));
  if (!go) {
    console.log(gray('  cancelado.'));
    return;
  }

  const failed = [];
  for (const row of plan) {
    console.log('');
    console.log(`  ${bold(`▶ ${row.key}`)}`);
    const args = row.status.upstream
      ? ['push']
      : ['push', '-u', 'origin', row.status.branch];
    const r = spawnSync('git', args, { cwd: row.local, stdio: 'inherit' });
    if (r.status !== 0) failed.push(row.key);
  }

  console.log('');
  if (failed.length) {
    console.log(`  ${red(`${failed.length} falhou(ram): ${failed.join(', ')}`)}`);
    process.exitCode = 1;
  } else {
    console.log(`  ${green(`✓ ${plan.length} repositório(s) enviado(s)`)}`);
  }
}

async function cmdClone(positional) {
  const rows = collect().filter((r) => r.origin === 'entry' && !r.local);
  const wanted = positional.length ? rows.filter((r) => positional.includes(r.key)) : rows;

  if (!wanted.length) {
    console.log(`  ${green('todos os projetos indexados já estão no disco')}`);
    return;
  }

  for (const row of wanted) {
    const dest = join(WORKSPACE, row.dir);
    if (existsSync(dest)) {
      console.log(`  ${yellow('já existe')} ${dest}`);
      continue;
    }
    console.log('');
    console.log(`  ${bold(`▶ ${row.key}`)} ${gray(`${row.meta.repo} → ${dest}`)}`);
    const r = spawnSync('git', ['clone', row.meta.repo, dest], { stdio: 'inherit' });
    if (r.status !== 0) process.exitCode = 1;
  }
}

function cmdCheck() {
  const errors = [];
  const warns = [];
  const ids = new Map();
  const repos = new Map();

  for (const entry of listEntries()) {
    const where = `${entry.dir}/meta.json`;
    const meta = entry.meta;

    if (!meta) {
      errors.push(`${where}: JSON inválido`);
      continue;
    }
    for (const key of ['id', 'name', 'repo']) {
      if (!meta[key]) errors.push(`${where}: falta "${key}"`);
    }
    if (meta.id && meta.id !== entry.dir) {
      errors.push(`${where}: "id" (${meta.id}) difere da pasta (${entry.dir})`);
    }
    if (meta.id) {
      if (ids.has(meta.id)) errors.push(`${where}: id duplicado (${ids.get(meta.id)})`);
      ids.set(meta.id, where);
    }
    for (const key of ['repo', 'site', 'releases.url']) {
      const value = key.split('.').reduce((o, k) => o?.[k], meta);
      if (typeof value === 'string' && !/^https?:\/\//.test(value)) {
        errors.push(`${where}: "${key}" precisa ser URL http(s)`);
      }
    }

    const normalized = normalizeRepo(meta.repo);
    if (normalized) {
      if (repos.has(normalized)) errors.push(`${where}: repo duplicado (${repos.get(normalized)})`);
      repos.set(normalized, where);
    }

    for (const key of ['stack', 'highlights']) {
      if (meta[key] !== undefined && !Array.isArray(meta[key])) {
        errors.push(`${where}: "${key}" deve ser lista`);
      }
    }

    if (!existsSync(join(ROOT, entry.dir, 'README.md'))) {
      errors.push(`${entry.dir}: falta README.md (case study)`);
    }
    if (meta.screenshot && !existsSync(join(ROOT, entry.dir, meta.screenshot))) {
      errors.push(`${entry.dir}: falta ${meta.screenshot}`);
    }
    if (!meta.screenshot) warns.push(`${where}: sem "screenshot"`);
    if (!meta.tagline) warns.push(`${where}: sem "tagline"`);
    if (!meta.taglineEn) {
      warns.push(`${where}: sem "taglineEn" (a grade da landing cai para o português)`);
    }
    if (meta.taglineEn !== undefined && typeof meta.taglineEn !== 'string') {
      errors.push(`${where}: "taglineEn" deve ser texto`);
    }
    if (!meta.site && !meta.releases?.url) {
      warns.push(`${where}: sem "site" nem "releases" (onde experimentar?)`);
    }

    const local = resolveLocalDir(entry);
    if (!local) {
      warns.push(`${entry.dir}: repo local não encontrado — "kprojects clone ${entry.dir}"`);
    } else if (normalized && normalizeRepo(remoteOf(local)) !== normalized) {
      errors.push(
        `${entry.dir}: remote local (${remoteOf(local) || 'vazio'}) difere de "repo" no meta.json`,
      );
    }
  }

  const entries = listEntries();
  const indexed = new Set(
    entries.filter((e) => e.meta?.repo).map((e) => normalizeRepo(e.meta.repo)),
  );
  const indexedDirs = new Set(entries.map((e) => resolveLocalDir(e)).filter(Boolean).map((d) => resolve(d)));

  let kids = [];
  try {
    kids = readdirSync(ROOT, { withFileTypes: true });
  } catch {
    /* ignora */
  }
  for (const kid of kids) {
    if (!kid.isDirectory() || kid.name.startsWith('.')) continue;
    const dir = join(ROOT, kid.name);
    if (!isRepo(dir)) continue;
    if (indexedDirs.has(resolve(dir)) || indexed.has(normalizeRepo(remoteOf(dir)))) continue;
    warns.push(`${kid.name}: repositório na galeria sem entrada de vitrine`);
  }

  console.log('');
  if (!errors.length && !warns.length) {
    console.log(`  ${green('✓ vitrine consistente')} — ${ids.size} projeto(s)`);
    return;
  }
  for (const message of errors) console.log(`  ${red('✗')} ${message}`);
  for (const message of warns) console.log(`  ${yellow('!')} ${message}`);
  console.log('');
  console.log(`  ${errors.length} erro(s) · ${warns.length} aviso(s)`);
  if (errors.length) process.exitCode = 1;
}

function cmdNew(positional, opts) {
  const id = opts.id ?? positional[0];
  if (!id) {
    console.error('uso: kprojects new <id> [--dir <pasta>] [--repo <url>] [--site <url>] [--name <nome>]');
    process.exitCode = 1;
    return;
  }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    console.error(red('id deve ser slug: minúsculas, números e hífen'));
    process.exitCode = 1;
    return;
  }

  const dest = join(ROOT, id);
  if (existsSync(dest)) {
    console.error(red(`${id}/ já existe`));
    process.exitCode = 1;
    return;
  }

  const localDir = opts.dir ? resolve(process.cwd(), opts.dir) : null;
  const repo = cleanRepoUrl(
    opts.repo ?? (localDir && isRepo(localDir) ? remoteOf(localDir) : ''),
  );
  if (!repo) {
    console.error(red('informe --repo <url> ou --dir <pasta com remote configurado>'));
    process.exitCode = 1;
    return;
  }

  const name =
    opts.name ?? id.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join(' ');
  const site = opts.site ?? null;

  const meta = {
    id,
    name,
    tagline: '',
    taglineEn: '',
    status: 'wip',
    repo,
    site,
    stack: [],
    highlights: [],
  };

  const readme = [
    `# ${name}`,
    '',
    'Case study: por que este projeto existe, o que ele demonstra e o que vale nota',
    'na construção. O código mora no repositório dele, não aqui.',
    '',
    '| | |',
    '|---|---|',
    `| **Status** | em andamento |`,
    `| **Stack** | — |`,
    `| **Código** | ${repo} |`,
    `| **Site** | ${site ?? '—'} |`,
    '',
    '## O que é',
    '',
    '',
    '## Decisões que valem nota',
    '',
    '- ',
    '',
    '## Como rodar',
    '',
    '```bash',
    `git clone ${repo}`,
    '```',
    '',
    '## Por que mora em repositório próprio',
    '',
    'Ganhou vida própria — build e deploy independentes — então tem repositório',
    'próprio. Aqui fica só a vitrine: este case study, o screenshot e o `meta.json`.',
    '',
  ].join('\n');

  mkdirSync(dest, { recursive: true });
  writeFileSync(join(dest, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  writeFileSync(join(dest, 'README.md'), readme);

  console.log('');
  console.log(`  ${green('✓')} criado ${cyan(`${id}/meta.json`)} e ${cyan(`${id}/README.md`)}`);
  console.log(`  ${gray('próximos passos:')}`);
  console.log(`  · preencher tagline/stack e escrever o case study`);
  console.log(`  · salvar ${cyan(`${id}/screenshot.webp`)} e adicionar ${gray('"screenshot": "screenshot.webp"')} ao meta.json`);
  console.log(`  · ${cyan('kprojects check')}`);
}

function cmdOpen(positional, flags) {
  const query = positional[0];
  if (!query) {
    console.error('uso: kprojects open <id> [--site] [--release]');
    process.exitCode = 1;
    return;
  }

  const rows = collect();
  const row = rows.find(
    (r) =>
      r.key === query ||
      r.dir === query ||
      (r.meta?.name ?? '').toLowerCase() === query.toLowerCase(),
  );
  if (!row) {
    console.error(red(`projeto desconhecido: ${query}`));
    process.exitCode = 1;
    return;
  }

  const url = flags.has('site')
    ? row.meta?.site
    : flags.has('release')
      ? row.meta?.releases?.url
      : row.meta?.repo;
  if (!url) {
    console.error(red(`sem URL para ${query} (${flags.has('site') ? 'site' : flags.has('release') ? 'releases' : 'repo'})`));
    process.exitCode = 1;
    return;
  }

  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  const r = spawnSync(opener, [url], { stdio: 'ignore', detached: true });
  if (r.error) console.log(url);
  else console.log(`  ${gray('abrindo')} ${cyan(url)}`);
}

function usage() {
  console.log(`
  ${bold('kprojects')} — galeria Kamelon Projects

  ${bold('uso')}
    kprojects [status] [--net]        estado de todos os projetos
    kprojects sync [--net]            git fetch em tudo, depois o status
    kprojects push [id…] [-y] [--dry-run] [--require-clean]
                                      envia os commits pendentes (árvore suja não
                                      bloqueia; --require-clean exige limpa)
    kprojects clone [id…]             clona os projetos que faltam no disco
    kprojects check                   valida meta.json e arquivos da vitrine
    kprojects new <id> [--dir <p>] [--repo <u>] [--site <u>] [--name <n>]
                                      cria uma entrada de vitrine
    kprojects open <id> [--site|--release]
                                      abre repo, site ou releases no navegador

  ${bold('como funciona')}
    Cada repositório é achado pelo remote do git que corresponde ao "repo" do
    meta.json — não há config para manter. Pasta em outro lugar? Liste em
    projects.local.json: { "id": "/caminho/absoluto" }.
`);
}

/* ───────────────────────────── entrada ───────────────────────────── */

const VALUE_FLAGS = new Set(['dir', 'repo', 'site', 'name', 'id']);

function parse(argv) {
  const flags = new Set();
  const opts = {};
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      flags.add('help');
    } else if (arg === '-y' || arg === '--yes') {
      flags.add('yes');
    } else if (arg.startsWith('--')) {
      const [key, inline] = arg.slice(2).split('=');
      if (inline !== undefined) {
        opts[key] = inline;
      } else if (VALUE_FLAGS.has(key)) {
        opts[key] = argv[++i];
      } else {
        flags.add(key);
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, opts, positional };
}

async function main() {
  const argv = process.argv.slice(2);
  const known = new Set(['status', 'sync', 'push', 'clone', 'check', 'new', 'open', 'help']);
  const command = argv[0] && known.has(argv[0]) ? argv[0] : 'status';
  const rest = argv[0] === command ? argv.slice(1) : argv;
  const { flags, opts, positional } = parse(rest);

  if (flags.has('help') || command === 'help') {
    usage();
    return;
  }

  console.log('');

  switch (command) {
    case 'sync':
      await cmdSync(flags);
      break;
    case 'push':
      await cmdPush(positional, flags);
      break;
    case 'clone':
      await cmdClone(positional);
      break;
    case 'check':
      cmdCheck();
      break;
    case 'new':
      cmdNew(positional, opts);
      break;
    case 'open':
      cmdOpen(positional, flags);
      break;
    case 'status':
    default:
      await cmdStatus(flags);
      break;
  }
  console.log('');
}

main().catch((error) => {
  console.error(red(`erro: ${error?.message ?? error}`));
  process.exitCode = 1;
});
