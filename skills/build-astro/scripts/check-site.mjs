#!/usr/bin/env node
// Confere um site criado a partir do Astro Starter antes da entrega.
// Uso: node check-site.mjs [raiz do projeto] [--json]
// Procura: placeholders do starter, <img> cru e imagens em public/, valores soltos que deveriam
// ser tokens, assets e coleções de ícones sem uso e, se houver build, placeholders na saída.
// Sai com código 1 quando encontra pendências. Os achados de "sem uso" são candidatos: confirme antes de apagar.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const root = resolve(args.find((a) => !a.startsWith("--")) ?? ".");
if (!existsSync(join(root, "package.json"))) {
  console.error(`check-site: package.json não encontrado em ${root}`);
  process.exit(2);
}

const TEXT_EXT = new Set([".astro", ".ts", ".js", ".mjs", ".md", ".mdx", ".json", ".jsonc", ".yml", ".yaml", ".css", ".html", ".txt", ".svelte", ".vue", ".tsx", ".jsx"]);
const SKIP_DIRS = new Set(["node_modules", ".git", ".astro", ".wrangler", "dist", ".figma", ".vercel", ".netlify"]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}
const rel = (p) => relative(root, p).replaceAll("\\", "/");
const read = (p) => readFileSync(p, "utf8");

const IGNORE = /^(package-lock\.json|AGENTS\.md|CLAUDE\.md|\.github\/)/;
const projectFiles = walk(root).filter((f) => TEXT_EXT.has(extname(f)) && !IGNORE.test(rel(f)));
const srcFiles = projectFiles.filter((f) => rel(f).startsWith("src/"));
const findings = { placeholders: [], rawImg: [], publicImages: [], looseValues: [], unusedAssets: [], unusedIconSets: [], dist: [] };

// 1. Placeholders do starter e dados de exemplo
const PLACEHOLDERS = [
  /seu-dominio/i,
  /astro-starter/i,
  /Astro Starter/,
  /(?<!por )\bexemplo\b/i,
  /lorem ipsum/i,
  /5511999999999/,
  /usuario-ou-org/i,
  /example\.(com|org)/i,
  /\bTODO\b|\bFIXME\b/,
];
for (const file of projectFiles) {
  read(file)
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (/^\s*(\/\/|\*|<!--)/.test(line)) return;
      const hit = PLACEHOLDERS.find((re) => re.test(line));
      if (hit) findings.placeholders.push(`${rel(file)}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
}

// 2. <img> cru e imagens servidas sem processamento
for (const file of srcFiles.filter((f) => [".astro", ".md", ".mdx"].includes(extname(f)))) {
  read(file)
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (/<img\b/i.test(line) && !/<Image\b|<Picture\b/.test(line)) findings.rawImg.push(`${rel(file)}:${i + 1}`);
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
    if (/class(:list)?=|style=/.test(line)) {
      counts.hex += (line.match(/#[0-9a-f]{3,8}\b/gi) ?? []).length;
      counts.arbitrary += (line.match(/-\[[^\]]*\d(px|rem|%)?[^\]]*\]/g) ?? []).length;
    }
  }
  if (counts.hex + counts.arbitrary >= 3) findings.looseValues.push(`${rel(file)}: ${counts.hex} cor(es) hex, ${counts.arbitrary} valor(es) arbitrário(s)`);
}

// 4. Assets sem referência (candidatos)
const corpus = projectFiles.filter((f) => !rel(f).startsWith("src/assets/")).map(read).join("\n");
for (const file of walk(join(root, "src", "assets"))) {
  const name = basename(file);
  if (name.startsWith(".")) continue;
  const stem = basename(file, extname(file));
  const isIcon = rel(file).startsWith("src/assets/icons/");
  const used = corpus.includes(name) || (isIcon && new RegExp(`["'\`]${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`).test(corpus));
  if (!used) findings.unusedAssets.push(rel(file));
}

// 5. Coleções @iconify-json sem uso
const pkg = JSON.parse(read(join(root, "package.json")));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const srcCorpus = srcFiles.map(read).join("\n");
for (const dep of Object.keys(deps).filter((d) => d.startsWith("@iconify-json/"))) {
  const prefix = dep.split("/")[1];
  if (!new RegExp(`["'\`]${prefix}:[a-z0-9-]+`).test(srcCorpus)) findings.unusedIconSets.push(dep);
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
  placeholders: "Placeholders ou dados de exemplo",
  rawImg: "<img> cru em vez de <Image> (confirme se é exceção técnica)",
  publicImages: "Imagens em public/ sem processamento do Astro",
  looseValues: "Valores soltos em classes (troque por tokens do @theme quando repetirem)",
  unusedAssets: "Assets sem referência encontrada (candidatos a remover)",
  unusedIconSets: "Coleções de ícones instaladas sem uso",
  dist: "Placeholders ou origem local na saída do build",
};
const total = Object.values(findings).reduce((a, l) => a + l.length, 0);

if (asJson) console.log(JSON.stringify({ root, total, findings }, null, 2));
else {
  console.log(`check-site: ${root}`);
  for (const [key, list] of Object.entries(findings)) {
    console.log(`\n${list.length ? "✗" : "✓"} ${labels[key]}: ${list.length}`);
    for (const item of list.slice(0, 25)) console.log(`  ${item}`);
    if (list.length > 25) console.log(`  … +${list.length - 25}`);
  }
  if (!existsSync(distDir)) console.log("\n(sem dist/: rode o build para conferir a saída)");
  console.log(`\n${total ? `${total} pendência(s) para revisar.` : "Nenhuma pendência encontrada."}`);
}
process.exit(total ? 1 : 0);
