#!/usr/bin/env node
// Cria um site a partir da versão mais recente do Astro Starter.
// Uso: node new-site.mjs <destino> [--site-url <url>] [--no-install] [--repo <url>]
// Saída: JSON com destino, commit do starter, raiz Git, SITE_URL usado e estado da instalação.
//
// O destino pode já conter pastas de trabalho do agente e do design (.figma, .claude, .agents…)
// e um .git recém-criado: eles são preservados. Qualquer outro arquivo faz o script parar sem escrever nada.
// Também grava .build-astro/starter.json (fora do versionamento) com o commit do starter e as
// impressões dos arquivos que precisam ser trocados, usadas pelo check-site.mjs.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const DEFAULT_REPO = "https://github.com/criativiarte/astro-starter.git";
const LOCAL_ORIGIN = "http://localhost:4321";
// Entradas que podem existir no destino antes do clone.
const TOLERATED = new Set([".git", ".figma", ".lighthouse", ".claude", ".agents", ".codex", ".cursor", ".vscode", ".idea", ".DS_Store", "Thumbs.db", "desktop.ini"]);
// Pastas que o projeto não deve versionar, além das que o starter já ignora.
const IGNORE_LINES = [".figma/", ".lighthouse/", ".build-astro/"];

function parseArgs(argv) {
  const opts = { dest: null, siteUrl: null, install: true, repo: DEFAULT_REPO };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--site-url") opts.siteUrl = valueOf(argv, i++);
    else if (arg === "--no-install") opts.install = false;
    else if (arg === "--repo") opts.repo = valueOf(argv, i++);
    else if (arg === "-h" || arg === "--help") opts.help = true;
    else if (!opts.dest && !arg.startsWith("--")) opts.dest = arg;
    else fail(`argumento inesperado: ${arg}`);
  }
  return opts;
}

function valueOf(argv, i) {
  const value = argv[i + 1];
  if (value === undefined || value.startsWith("--")) fail(`${argv[i]} precisa de um valor.`);
  return value;
}

function fail(message, code = 1) {
  console.error(`new-site: ${message}`);
  process.exit(code);
}

function run(cmd, args, cwd, quiet = false) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    stdio: quiet ? ["ignore", "pipe", "pipe"] : ["ignore", "pipe", "inherit"],
    shell: process.platform === "win32" && cmd === "npm",
  }).trim();
}

function gitRootOf(dir) {
  try {
    return run("git", ["rev-parse", "--show-toplevel"], dir, true);
  } catch {
    return null;
  }
}

// Confere ">=x.y.z" (o formato usado pelo starter). Outros formatos não bloqueiam.
function satisfiesEngine(range, version) {
  const m = /^>=\s*(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(String(range ?? "").trim());
  if (!m) return true;
  const want = m.slice(1).map((v) => Number(v ?? 0));
  const have = version.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (have[i] !== want[i]) return have[i] > want[i];
  return true;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function listFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) listFiles(full, out);
    else out.push(full);
  }
  return out;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.dest) {
  console.log("Uso: node new-site.mjs <destino> [--site-url <url>] [--no-install] [--repo <url>]");
  process.exit(opts.help ? 0 : 1);
}

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < 22) fail(`Node ${process.versions.node} detectado; o starter exige Node 22 ou superior.`);

const dest = resolve(opts.dest);
const extra = existsSync(dest) ? readdirSync(dest).filter((n) => !TOLERATED.has(n)) : [];
if (extra.length) {
  fail(`o destino tem arquivos que não são do agente nem do design: ${extra.slice(0, 5).join(", ")}${extra.length > 5 ? "…" : ""}. Escolha uma pasta vazia.`, 2);
}
if (opts.siteUrl && !/^https?:\/\/[^\s/]+/.test(opts.siteUrl)) {
  fail(`--site-url precisa ser uma URL http(s) completa: ${opts.siteUrl}`);
}

const parent = dirname(dest);
if (!existsSync(parent)) fail(`a pasta pai não existe: ${parent}`);
mkdirSync(dest, { recursive: true });

// Clona numa subpasta temporária do destino e move o conteúdo, para preservar as entradas toleradas.
const tmp = join(dest, `.starter-clone-${process.pid}`);
try {
  run("git", ["clone", "--depth", "1", "--quiet", opts.repo, tmp], process.cwd());
} catch (error) {
  rmSync(tmp, { recursive: true, force: true });
  fail(`não foi possível clonar ${opts.repo}. Verifique rede e acesso. Não recrie o starter de memória.\n${error.message}`, 3);
}
const starterCommit = run("git", ["rev-parse", "--short", "HEAD"], tmp, true);
rmSync(join(tmp, ".git"), { recursive: true, force: true });
const collisions = readdirSync(tmp).filter((n) => existsSync(join(dest, n)));
if (collisions.length) {
  rmSync(tmp, { recursive: true, force: true });
  fail(`o starter tem entradas que já existem no destino: ${collisions.join(", ")}. Mova-as e rode de novo.`, 2);
}
for (const name of readdirSync(tmp)) renameSync(join(tmp, name), join(dest, name));
rmSync(tmp, { recursive: true, force: true });

// Node exigido pelo starter.
let engine = null;
try {
  engine = JSON.parse(readFileSync(join(dest, "package.json"), "utf8")).engines?.node ?? null;
} catch {}
const nodeOk = satisfiesEngine(engine, process.versions.node);

// Pastas de trabalho fora do versionamento.
const gitignore = join(dest, ".gitignore");
const current = existsSync(gitignore) ? readFileSync(gitignore, "utf8") : "";
const missing = IGNORE_LINES.filter((l) => !current.split(/\r?\n/).some((x) => x.trim() === l || x.trim() === l.slice(0, -1)));
if (missing.length) appendFileSync(gitignore, `${current && !current.endsWith("\n") ? "\n" : ""}\n# build-astro: design, auditorias e estado local\n${missing.join("\n")}\n`);

let gitRoot = gitRootOf(dest);
let gitInitialized = false;
if (!gitRoot) {
  run("git", ["init", "--quiet"], dest, true);
  gitRoot = dest;
  gitInitialized = true;
}

// SITE_URL: o domínio confirmado ou a origem local, só para verificar.
const siteUrl = opts.siteUrl ?? LOCAL_ORIGIN;
writeFileSync(join(dest, ".env"), `SITE_URL=${siteUrl}\n`);

// Impressões dos arquivos que o README do starter manda trocar.
const IMAGE = /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i;
const EXAMPLE_DATA = ["authors.json", "tags.json", "scripts.json"].map((f) => join(dest, "src/content", f));
const fingerprints = {};
for (const file of [
  ...["public", "src/assets", ".github/assets"].flatMap((d) => listFiles(join(dest, d)).filter((f) => IMAGE.test(f))),
  ...listFiles(join(dest, "src/content/posts")).filter((f) => /\.mdx?$/i.test(f)),
  ...[...EXAMPLE_DATA, join(dest, "README.md"), join(dest, "src/pages/index.astro")].filter(existsSync),
]) {
  fingerprints[relative(dest, file).replaceAll("\\", "/")] = sha256(file);
}
mkdirSync(join(dest, ".build-astro"), { recursive: true });
writeFileSync(join(dest, ".build-astro", "starter.json"), `${JSON.stringify({ repo: opts.repo, commit: starterCommit, clonedAt: new Date().toISOString(), fingerprints }, null, 2)}\n`);

let installed = false;
let installError = null;
if (opts.install && nodeOk) {
  const lock = existsSync(join(dest, "package-lock.json"));
  try {
    run("npm", [lock ? "ci" : "install", "--no-audit", "--no-fund"], dest);
    installed = true;
  } catch (error) {
    installError = error.message.split("\n")[0];
  }
} else if (opts.install) {
  installError = `Node ${process.versions.node} não atende ao engines.node do starter (${engine}). Instalação não executada.`;
}

console.log(
  JSON.stringify(
    {
      dest,
      starterRepo: opts.repo,
      starterCommit,
      nodeRequired: engine,
      nodeOk,
      gitRoot,
      gitInitialized,
      siteUrl,
      siteUrlLocal: !opts.siteUrl,
      installed,
      installError,
      next: [
        "Leia README.md e AGENTS.md do starter clonado.",
        !opts.siteUrl ? `Sem domínio confirmado: .env usa ${LOCAL_ORIGIN} só para check, build e preview. Não publique esse build.` : null,
      ].filter(Boolean),
    },
    null,
    2,
  ),
);
process.exit(installError ? 4 : 0);
