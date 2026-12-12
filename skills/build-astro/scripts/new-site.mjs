#!/usr/bin/env node
// Cria um site a partir da versão mais recente do Astro Starter.
// Uso: node new-site.mjs <destino> [--site-url <url>] [--no-install] [--repo <url>]
// Saída: JSON com destino, commit do starter, raiz Git e estado da instalação.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const DEFAULT_REPO = "https://github.com/criativiarte/astro-starter.git";

function parseArgs(argv) {
  const opts = { dest: null, siteUrl: null, install: true, repo: DEFAULT_REPO };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--site-url") opts.siteUrl = argv[++i];
    else if (arg === "--no-install") opts.install = false;
    else if (arg === "--repo") opts.repo = argv[++i];
    else if (arg === "-h" || arg === "--help") opts.help = true;
    else if (!opts.dest) opts.dest = arg;
    else fail(`Argumento inesperado: ${arg}`);
  }
  return opts;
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

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.dest) {
  console.log("Uso: node new-site.mjs <destino> [--site-url <url>] [--no-install] [--repo <url>]");
  process.exit(opts.help ? 0 : 1);
}

const dest = resolve(opts.dest);
if (existsSync(dest) && readdirSync(dest).length > 0) {
  fail(`o destino não está vazio (inclui arquivos ocultos): ${dest}. Escolha outra pasta.`, 2);
}
if (opts.siteUrl && !/^https?:\/\/[^\s/]+/.test(opts.siteUrl)) {
  fail(`--site-url precisa ser uma URL http(s) completa: ${opts.siteUrl}`);
}

const parent = dirname(dest);
if (!existsSync(parent)) fail(`a pasta pai não existe: ${parent}`);

try {
  run("git", ["clone", "--depth", "1", "--quiet", opts.repo, dest], parent);
} catch (error) {
  fail(`não foi possível clonar ${opts.repo}. Verifique rede e acesso. Não recrie o starter de memória.\n${error.message}`, 3);
}

const starterCommit = run("git", ["rev-parse", "--short", "HEAD"], dest, true);
rmSync(resolve(dest, ".git"), { recursive: true, force: true });

let gitRoot = gitRootOf(dest);
let gitInitialized = false;
if (!gitRoot) {
  run("git", ["init", "--quiet"], dest, true);
  gitRoot = dest;
  gitInitialized = true;
}

if (opts.siteUrl) writeFileSync(resolve(dest, ".env"), `SITE_URL=${opts.siteUrl}\n`);

let installed = false;
let installError = null;
if (opts.install) {
  const lock = existsSync(resolve(dest, "package-lock.json"));
  try {
    run("npm", [lock ? "ci" : "install", "--no-audit", "--no-fund"], dest);
    installed = true;
  } catch (error) {
    installError = error.message.split("\n")[0];
  }
}

console.log(
  JSON.stringify(
    {
      dest,
      starterRepo: opts.repo,
      starterCommit,
      gitRoot,
      gitInitialized,
      siteUrlWritten: Boolean(opts.siteUrl),
      installed,
      installError,
      next: [
        "Leia README.md e AGENTS.md do starter clonado.",
        opts.siteUrl ? null : "Sem domínio confirmado: crie .env com a origem local só para verificar (não publique esse build).",
      ].filter(Boolean),
    },
    null,
    2,
  ),
);
process.exit(installError ? 4 : 0);
