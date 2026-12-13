#!/usr/bin/env node
// Confere um site criado a partir do Astro Starter antes da entrega.
// Uso: node check-site.mjs [raiz do projeto] [--json]
// Procura: placeholders do starter, TODO e FIXME, arquivos do starter ainda sem troca (com o
// .build-astro/starter.json gravado pelo new-site.mjs), <img> cru e imagens em public/, valores
// soltos que deveriam ser tokens, assets e coleções de ícones sem uso e, se houver build,
// placeholders e origem local na saída.
// Sai com código 1 quando encontra pendências. Os achados de "sem uso" são candidatos: confirme antes de apagar.

import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const unknown = args.find((a) => a.startsWith("--") && a !== "--json");
if (unknown) {
  console.error(`check-site: argumento inesperado: ${unknown}\nUso: node check-site.mjs [raiz do projeto] [--json]`);
  process.exit(2);
}
const root = resolve(args.find((a) => !a.startsWith("--")) ?? ".");
if (!existsSync(join(root, "package.json"))) {
  console.error(`check-site: package.json não encontrado em ${root}`);
  process.exit(2);
}

const TEXT_EXT = new Set([".astro", ".ts", ".js", ".mjs", ".md", ".mdx", ".json", ".jsonc", ".yml", ".yaml", ".css", ".html", ".txt", ".svelte", ".vue", ".tsx", ".jsx"]);
const CODE_EXT = new Set([".astro", ".ts", ".js", ".mjs", ".css", ".svelte", ".vue", ".tsx", ".jsx", ".jsonc"]);
const SKIP_DIRS = new Set(["node_modules", ".git", ".astro", ".wrangler", "dist", ".figma", ".lighthouse", ".build-astro", ".vercel", ".netlify"]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}
const rel = (p) => relative(root, p).replaceAll("\\", "/");
const read = (p) => readFileSync(p, "utf8");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const IGNORE = /^(package-lock\.json|AGENTS\.md|CLAUDE\.md|\.github\/)/;
const projectFiles = walk(root).filter((f) => TEXT_EXT.has(extname(f)) && !IGNORE.test(rel(f)));
const srcFiles = projectFiles.filter((f) => rel(f).startsWith("src/"));
const findings = { placeholders: [], starterFiles: [], rawImg: [], publicImages: [], looseValues: [], unusedAssets: [], unusedIconSets: [], dist: [] };

// 1. Placeholders do starter, dados de exemplo e pendências no código
// Só em comentário ou seguido de ":" ou "(": "TODO" em maiúsculas também é palavra do português.
const TODO = /(?:\/\/|\/\*|<!--|^\s*[*#]).*\b(TODO|FIXME)\b|\b(TODO|FIXME)[:(]/;
const PLACEHOLDERS = [
  /seu-dominio/i,
  /astro-starter/i,
  /Astro Starter/,
  /(?<!por )\bexemplo\b/i,
  /lorem ipsum/i,
  /\b55\d{0,2}9{8,}\b/,
  /usuario-ou-org|nome-do-repositorio/i,
  /T[íi]tulo do Site/i,
  /example\.(com|org)/i,
];
for (const file of projectFiles) {
  const ext = extname(file);
  const commentRe = CODE_EXT.has(ext) ? /^\s*(\/\/|\/?\*|<!--)/ : [".yml", ".yaml"].includes(ext) ? /^\s*#/ : null;
  read(file)
    .split(/\r?\n/)
    .forEach((line, i) => {
      // Comentários de código explicam o starter e não chegam ao site; TODO e FIXME contam mesmo neles.
      const comment = commentRe?.test(line) ?? false;
      const hit = TODO.test(line) || (!comment && PLACEHOLDERS.some((re) => re.test(line)));
      if (hit) findings.placeholders.push(`${rel(file)}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
}

// 1b. Arquivos que o README do starter manda trocar e que continuam idênticos ao clone
const manifestFile = join(root, ".build-astro", "starter.json");
let manifest = null;
if (existsSync(manifestFile)) {
  try {
    manifest = JSON.parse(read(manifestFile));
  } catch {}
}
for (const [path, hash] of Object.entries(manifest?.fingerprints ?? {})) {
  const file = join(root, path);
  if (existsSync(file) && createHash("sha256").update(readFileSync(file)).digest("hex") === hash) findings.starterFiles.push(path);
}

// 2. <img> cru e imagens servidas sem processamento
for (const file of srcFiles.filter((f) => [".astro", ".md", ".mdx", ".svelte", ".vue", ".tsx", ".jsx"].includes(extname(f)))) {
  read(file)
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (/<img\b/i.test(line)) findings.rawImg.push(`${rel(file)}:${i + 1}`);
    });
}
const IMG_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg"]);
for (const file of walk(join(root, "public"))) {
  const r = rel(file);
  if (IMG_EXT.has(extname(file).toLowerCase()) && !/^public\/(favicon|apple-touch-icon|admin\/)/.test(r)) findings.publicImages.push(r);
}

// 3. Valores soltos que deveriam vir de tokens (cores hex e valores arbitrários do Tailwind fora do CSS de tema)
for (const file of srcFiles.filter((f) => extname(f) === ".astro")) {
  const text = read(file).replace(/<style[\s\S]*?<\/style>/g, (m) => m.replace(/[^\n]/g, " "));
  const counts = { hex: 0, arbitrary: 0 };
  for (const line of text.split(/\r?\n/)) {
    // Vale para qualquer linha, porque class:list costuma ocupar várias. bg-[#fff] conta uma vez.
    // Variantes como data-[state=open]: ou max-[40rem]: não são valores de estilo.
    counts.arbitrary += (line.match(/[a-z]-\[[^\]]+\](?!:)/g) ?? []).length;
    if (/class(:list)?=|style=/.test(line)) counts.hex += (line.replace(/-\[[^\]]*\]/g, "").match(/#[0-9a-f]{3,8}\b/gi) ?? []).length;
  }
  if (counts.hex + counts.arbitrary >= 3) findings.looseValues.push(`${rel(file)}: ${counts.hex} cor(es) hex, ${counts.arbitrary} valor(es) arbitrário(s)`);
}

// 4. Assets sem referência (candidatos)
const corpus = projectFiles.filter((f) => !rel(f).startsWith("src/assets/")).map(read).join("\n");
for (const file of walk(join(root, "src", "assets"))) {
  const name = basename(file);
  if (name.startsWith(".")) continue;
  const r = rel(file);
  // Ícones locais do astro-icon são citados pelo caminho relativo a src/assets/icons, sem extensão.
  const iconName = r.startsWith("src/assets/icons/") ? r.slice("src/assets/icons/".length).replace(/\.svg$/i, "") : null;
  const used = corpus.includes(name) || (iconName !== null && new RegExp(`["'\`]${escapeRe(iconName)}["'\`]`).test(corpus));
  if (!used) findings.unusedAssets.push(r);
}

// 5. Coleções @iconify-json sem uso
const pkg = JSON.parse(read(join(root, "package.json")));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const srcCorpus = srcFiles.map(read).join("\n");
for (const dep of Object.keys(deps).filter((d) => d.startsWith("@iconify-json/"))) {
  const prefix = dep.split("/")[1];
  if (!new RegExp(`["'\`]${escapeRe(prefix)}:[a-z0-9-]+`).test(srcCorpus)) findings.unusedIconSets.push(dep);
}

// 6. Saída do build
const distDir = join(root, "dist");
if (existsSync(distDir)) {
  const distFiles = walk(distDir).filter((f) => [".html", ".xml", ".txt"].includes(extname(f)));
  const checks = [
    ["seu-dominio", /seu-dominio/i],
    ["astro-starter", /astro-starter/i],
    ["Astro Starter", /Astro Starter/],
    ["origem local (normal só em build de verificação; não publique)", /(localhost|127\.0\.0\.1):\d+/],
  ];
  for (const [label, re] of checks) {
    const hits = distFiles.filter((f) => re.test(read(f)));
    if (hits.length) findings.dist.push(`${label}: ${hits.length} arquivo(s), ex.: ${hits.slice(0, 3).map(rel).join(", ")}`);
  }
}

const labels = {
  placeholders: "Placeholders, dados de exemplo, TODO e FIXME",
  starterFiles: "Arquivos ainda idênticos ao starter (troque ou remova)",
  rawImg: "<img> cru em vez de <Image> (confirme se é exceção técnica)",
  publicImages: "Imagens em public/ sem processamento do Astro",
  looseValues: "Valores soltos em classes (troque por tokens do @theme quando repetirem)",
  unusedAssets: "Assets sem referência encontrada (candidatos a remover)",
  unusedIconSets: "Coleções de ícones instaladas sem uso",
  dist: "Placeholders ou origem local na saída do build",
};
const total = Object.values(findings).reduce((a, l) => a + l.length, 0);

if (asJson) console.log(JSON.stringify({ root, total, starterCompared: Boolean(manifest), distChecked: existsSync(distDir), findings }, null, 2));
else {
  console.log(`check-site: ${root}`);
  for (const [key, list] of Object.entries(findings)) {
    console.log(`\n${list.length ? "✗" : "✓"} ${labels[key]}: ${list.length}`);
    for (const item of list.slice(0, 25)) console.log(`  ${item}`);
    if (list.length > 25) console.log(`  … +${list.length - 25}`);
  }
  if (!existsSync(distDir)) console.log("\n(sem dist/: rode o build para conferir a saída)");
  if (!manifest) console.log("(sem .build-astro/starter.json: a comparação com os arquivos do starter não foi feita)");
  console.log(`\n${total ? `${total} pendência(s) para revisar.` : "Nenhuma pendência encontrada."}`);
}
process.exit(total ? 1 : 0);
