#!/usr/bin/env node
// Resume uma exportação do Figma (Framelink ou figspec, em ZIP, pasta ou JSON, ou JSON no formato da
// REST API) num índice compacto, para o agente não carregar o JSON bruto.
// Uso: node design-index.mjs <export.zip|pasta|arquivo.json> [--out <pasta>] [--depth <n>]
// Gera em --out (padrão: .figma/index):
//   index.md       frames, viewports, tokens por frequência, valores próximos, componentes, padrões repetidos e assets
//   tokens.json    os mesmos dados em formato de máquina
//   frames/*.md    esboço de cada frame (hierarquia, medidas, Auto Layout, cores, textos completos e caminhos dos assets), para ler só a rota em uso

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, normalize, relative, resolve, sep } from "node:path";

// ---------- argumentos ----------
const argv = process.argv.slice(2);
const opts = { input: null, out: ".figma/index", depth: 5 };
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--out") opts.out = valueOf(i++);
  else if (argv[i] === "--depth") opts.depth = Number(valueOf(i++));
  else if (argv[i] === "-h" || argv[i] === "--help") usage(0);
  else if (!opts.input && !argv[i].startsWith("--")) opts.input = argv[i];
  else usage(1);
}
if (!opts.input) usage(1);
if (!Number.isInteger(opts.depth) || opts.depth < 1) fail("--depth precisa ser um inteiro maior que zero.");

function valueOf(i) {
  const value = argv[i + 1];
  if (value === undefined || value.startsWith("--")) fail(`${argv[i]} precisa de um valor.`);
  return value;
}
function usage(code) {
  console.log("Uso: node design-index.mjs <export.zip|pasta|arquivo.json> [--out <pasta>] [--depth <n>]");
  process.exit(code);
}
function fail(message) {
  console.error(`design-index: ${message}`);
  process.exit(1);
}

// Caminhos relativos à pasta de trabalho, de onde o agente roda os comandos; absolutos se estiverem fora dela.
const relp = (p) => {
  const r = relative(process.cwd(), p);
  return (r.startsWith("..") || isAbsolute(r) ? p : r).replaceAll("\\", "/");
};
const input = resolve(opts.input);
const outDir = resolve(opts.out);
if (!existsSync(input)) fail(`não encontrado: ${input}`);

// ---------- localizar JSONs ----------
function extractZip(zip, dest) {
  // Usa o bsdtar do sistema (Windows 10+ e macOS leem ZIP) ou unzip (Linux).
  // O GNU tar do Git Bash não lê ZIP, por isso o Windows usa o tar.exe do System32.
  const tryRun = (cmd, args) => {
    try {
      return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    } catch {
      return null;
    }
  };
  const winTar = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : null;
  const tools = [
    winTar && existsSync(winTar) ? { list: [winTar, ["-tf", zip]], extract: [winTar, ["-xf", zip, "-C", dest]] } : null,
    { list: ["unzip", ["-Z1", zip]], extract: ["unzip", ["-q", "-o", zip, "-d", dest]] },
    process.platform === "darwin" ? { list: ["tar", ["-tf", zip]], extract: ["tar", ["-xf", zip, "-C", dest]] } : null,
  ].filter(Boolean);
  const tool = tools.find((t) => tryRun(...t.list) !== null);
  if (!tool) fail("não encontrei tar (bsdtar) nem unzip para ler o ZIP. Extraia-o manualmente e passe a pasta.");
  for (const entry of tryRun(...tool.list).split(/\r?\n/).filter(Boolean)) {
    const target = normalize(join(dest, entry));
    if (isAbsolute(entry) || entry.split(/[\\/]/).includes("..") || !target.startsWith(normalize(dest + sep))) {
      fail(`entrada insegura no ZIP, extração cancelada: ${entry}`);
    }
  }
  mkdirSync(dest, { recursive: true });
  if (tryRun(...tool.extract) === null) fail("não consegui extrair o ZIP. Extraia-o manualmente e passe a pasta.");
}

function findJsonFiles(dir, depth = 0, found = []) {
  if (depth > 4) return found;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".git")) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (resolve(full) !== outDir) findJsonFiles(full, depth + 1, found);
    } else if (extname(name).toLowerCase() === ".json" && st.size > 0) {
      found.push(full);
    }
  }
  return found;
}

let baseDir;
let jsonFiles;
if (statSync(input).isDirectory()) {
  baseDir = input;
  jsonFiles = findJsonFiles(input);
} else if (extname(input).toLowerCase() === ".zip") {
  baseDir = join(dirname(input), basename(input, ".zip"));
  if (!existsSync(baseDir)) extractZip(input, baseDir);
  else if (statSync(input).mtimeMs > statSync(baseDir).mtimeMs) {
    fail(`${relp(baseDir)} já existe e é mais antigo que o ZIP. Apague a pasta ou exporte o ZIP com outro nome.`);
  } else console.error(`design-index: usando a extração existente em ${relp(baseDir)}.`);
  jsonFiles = findJsonFiles(baseDir);
} else {
  baseDir = dirname(input);
  jsonFiles = [input];
}

// ---------- utilitários ----------
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const px = (n) => (n === undefined || n === null ? null : round(n, 1));
const hex2 = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
function colorHex(c, opacity = 1) {
  const a = (c.a ?? 1) * opacity;
  return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${a < 0.999 ? hex2(a) : ""}`.toUpperCase();
}
function oklab({ r, g, b }) {
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const slug = (s) =>
  String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "frame";
const cell = (s) => String(s).replace(/\s+/g, " ").replaceAll("|", "\\|");
const clip = (s, n = 90) => {
  const t = String(s).replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};

class Counter {
  constructor() {
    this.map = new Map();
  }
  add(key, frame, extra) {
    const item = this.map.get(key) ?? { key, count: 0, frames: new Set(), byFrame: {}, ...extra };
    item.count++;
    if (frame) {
      item.frames.add(frame);
      item.perFrame = Math.max(item.perFrame ?? 0, (item.byFrame[frame] = (item.byFrame[frame] ?? 0) + 1));
    }
    this.map.set(key, item);
  }
  sorted() {
    return [...this.map.values()].sort((a, b) => b.count - a.count);
  }
}

// ---------- coleta ----------
const colors = new Counter();
const typography = new Counter();
const spacing = new Counter();
const radii = new Counter();
const effects = new Counter();
const gradients = new Counter();
const components = new Counter();
const patterns = new Counter();
const frames = [];
const assets = { frameImages: {}, svgCount: 0, imageFillCount: 0, folders: new Set() };
const sources = [];
const svgPaths = new Map();
const fillPaths = new Map();
const labels = new Set();
const VECTORISH = new Set(["VECTOR", "BOOLEAN_OPERATION", "STAR", "LINE", "ELLIPSE", "POLYGON", "REGULAR_POLYGON"]);

// Raios do nó: um valor quando os quatro cantos são iguais, quatro quando diferem.
function cornersOf(node) {
  if (typeof node.cornerRadius === "number") return [px(node.cornerRadius)];
  const all = (node.rectangleCornerRadii ?? []).map(px);
  return new Set(all).size === 1 ? [all[0]] : all;
}

function walkTokens(node, frameName, ctx) {
  if (!node || node.visible === false) return;
  const paints = [
    ...(node.fills ?? []).map((p) => [p, node.type === "TEXT" ? "texto" : "preenchimento"]),
    ...(node.strokes ?? []).map((p) => [p, "borda"]),
  ];
  for (const [p, role] of paints) {
    if (p?.type === "SOLID" && p.visible !== false && p.color) {
      colors.add(colorHex(p.color, p.opacity ?? 1), frameName, { rgb: p.color, roles: new Set() });
      colors.map.get(colorHex(p.color, p.opacity ?? 1)).roles.add(role);
    } else if (p?.type?.startsWith("GRADIENT_") && p.visible !== false) {
      const stops = (p.gradientStops ?? []).map((s) => `${colorHex(s.color, p.opacity ?? 1)} ${Math.round((s.position ?? 0) * 100)}%`).join(", ");
      gradients.add(`${p.type.slice(9).toLowerCase()}: ${stops}`, frameName);
    }
  }
  if (node.type === "TEXT" && node.style) {
    const s = node.style;
    const styleName = node.styles?.text ? ctx.styles?.[node.styles.text]?.name : undefined;
    const key = [
      s.fontFamily,
      s.fontWeight,
      `${px(s.fontSize)}px`,
      s.lineHeightPx ? `lh ${px(s.lineHeightPx)}px` : "lh auto",
      s.letterSpacing ? `ls ${px(s.letterSpacing)}px` : null,
      s.textCase && s.textCase !== "ORIGINAL" ? s.textCase.toLowerCase() : null,
      s.italic ? "italic" : null,
    ]
      .filter(Boolean)
      .join(" · ");
    typography.add(key, frameName, { size: s.fontSize, styleName });
  }
  if (node.layoutMode && node.layoutMode !== "NONE") {
    for (const v of [node.itemSpacing, node.paddingTop, node.paddingRight, node.paddingBottom, node.paddingLeft, node.counterAxisSpacing]) {
      if (typeof v === "number" && v > 0) spacing.add(px(v), frameName, { value: px(v) });
    }
  }
  for (const r of new Set(cornersOf(node))) if (r > 0) radii.add(r, frameName, { value: r });
  for (const e of node.effects ?? []) {
    if (e.visible === false) continue;
    if (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW") {
      effects.add(`${e.type === "INNER_SHADOW" ? "inset " : ""}${px(e.offset?.x ?? 0)} ${px(e.offset?.y ?? 0)} ${px(e.radius ?? 0)} ${px(e.spread ?? 0)} ${e.color ? colorHex(e.color) : ""}`.trim(), frameName);
    } else if (e.type?.includes("BLUR")) effects.add(`${e.type.toLowerCase()} ${px(e.radius)}`, frameName);
  }
  if (node.type === "INSTANCE") {
    const comp = ctx.components?.[node.componentId];
    const set = comp?.componentSetId ? ctx.componentSets?.[comp.componentSetId]?.name : null;
    components.add(set ?? comp?.name ?? node.name, frameName, { variant: set ? comp?.name : null });
  } else if (["FRAME", "GROUP", "COMPONENT"].includes(node.type) && (node.children?.length ?? 0) >= 2) {
    const sig = `${node.name}|${node.layoutMode ?? "NONE"}|${node.children.map((c) => c.type).join(",")}`;
    patterns.add(sig, frameName, { sample: node.name });
  }
  if (VECTORISH.has(node.type)) return;
  for (const child of node.children ?? []) walkTokens(child, frameName, ctx);
}

function outline(node, origin, depth, lines, indent = "") {
  if (!node || node.visible === false) return;
  const bb = node.absoluteBoundingBox;
  const pos = bb ? ` ${px(bb.width)}×${px(bb.height)} @${px(bb.x - origin.x)},${px(bb.y - origin.y)}` : "";
  const parts = [`${indent}- ${node.type} "${clip(node.name, 40)}" (${node.id})${pos}`];
  if (node.layoutMode && node.layoutMode !== "NONE") {
    const pad = [node.paddingTop, node.paddingRight, node.paddingBottom, node.paddingLeft].map((v) => px(v ?? 0)).join("/");
    parts.push(`flex-${node.layoutMode === "HORIZONTAL" ? "row" : "col"} gap ${px(node.itemSpacing ?? 0)} pad ${pad}${node.primaryAxisAlignItems ? ` ${node.primaryAxisAlignItems.toLowerCase()}` : ""}${node.counterAxisAlignItems ? `/${node.counterAxisAlignItems.toLowerCase()}` : ""}`);
  }
  if (node.type === "TEXT") {
    const s = node.style ?? {};
    parts.push(`${s.fontFamily ?? "?"} ${s.fontWeight ?? ""} ${px(s.fontSize)}/${s.lineHeightPx ? px(s.lineHeightPx) : "auto"}${s.letterSpacing ? ` ls ${px(s.letterSpacing)}` : ""}${s.textCase && s.textCase !== "ORIGINAL" ? ` ${s.textCase.toLowerCase()}` : ""} ${quote(node.characters ?? "")}`);
  }
  const fill = (node.fills ?? []).find((p) => p.visible !== false);
  if (fill?.type === "SOLID" && fill.color) parts.push(`${node.type === "TEXT" ? "cor" : "bg"} ${colorHex(fill.color, fill.opacity ?? 1)}`);
  const stroke = (node.strokes ?? []).find((p) => p.visible !== false && p.type === "SOLID" && p.color);
  if (stroke) parts.push(`borda ${px(node.strokeWeight ?? 1)} ${colorHex(stroke.color, stroke.opacity ?? 1)}`);
  parts.push(...assetsOf(node));
  if (fill?.type?.startsWith("GRADIENT_")) parts.push(`gradiente ${fill.type.slice(9).toLowerCase()}`);
  const corners = cornersOf(node);
  if (corners.some((r) => r > 0)) parts.push(`r ${corners.join("/")}`);
  if (node.type === "INSTANCE") parts.push("instância");
  lines.push(parts.join(" · "));
  // Um nó exportado como SVG já é o asset: as formas internas não interessam.
  if (VECTORISH.has(node.type) || svgPaths.has(node.id)) return;
  if (depth <= 0) {
    const cut = { layers: 0, texts: [], assets: [] };
    for (const child of node.children ?? []) collectCut(child, cut);
    if (cut.layers) {
      lines.push(`${indent}  … ${cut.layers} camada(s) abaixo do limite de profundidade (gere de novo com --depth maior para ver medidas)`);
      for (const t of cut.texts) lines.push(`${indent}    texto: ${quote(t)}`);
      for (const a of new Set(cut.assets)) lines.push(`${indent}    ${a}`);
    }
    return;
  }
  for (const child of node.children ?? []) outline(child, origin, depth - 1, lines, `${indent}  `);
}
function collectCut(node, cut) {
  if (!node || node.visible === false) return;
  cut.layers++;
  if (node.type === "TEXT" && node.characters) cut.texts.push(node.characters);
  cut.assets.push(...assetsOf(node));
  if (!svgPaths.has(node.id)) for (const c of node.children ?? []) collectCut(c, cut);
}
// Texto inteiro: é o conteúdo do site, e cortá-lo obrigaria a abrir o JSON bruto. ⏎ marca quebra de linha.
const quote = (s) => `“${String(s).trim().replace(/\r\n|[\r\n\u2028]/g, " ⏎ ")}”`;
function assetsOf(node) {
  const out = [];
  if (svgPaths.has(node.id)) out.push(`svg ${svgPaths.get(node.id)}`);
  for (const p of node.fills ?? []) {
    if (p.type === "IMAGE" && p.visible !== false) out.push(`imagem ${fillPaths.get(p.imageRef) ?? `${p.imageRef ?? "?"} (arquivo não exportado)`}`);
  }
  return out;
}

// O design.json do figspec tem formato próprio (meta, frame, root). Converte para o formato de nós do Figma.
function cssColor(css) {
  const hex = /^#([0-9a-f]{6})$/i.exec(css ?? "");
  if (hex) return { r: parseInt(hex[1].slice(0, 2), 16) / 255, g: parseInt(hex[1].slice(2, 4), 16) / 255, b: parseInt(hex[1].slice(4), 16) / 255, a: 1 };
  const rgba = /^rgba?\(([^)]+)\)$/i.exec(css ?? "");
  if (!rgba) return null;
  const [r, g, b, a = 1] = rgba[1].split(",").map(Number);
  return { r: r / 255, g: g / 255, b: b / 255, a };
}
const cssPaint = (css) => {
  const color = cssColor(css);
  return color ? [{ type: "SOLID", color }] : [];
};
function fromFigspec(n, dir) {
  if (n.icon) svgPaths.set(n.id, relp(join(dir, n.icon)));
  const f = n.font ?? {};
  const [top, right, bottom, left] = n.layout?.padding ?? [];
  return {
    id: n.id,
    name: n.name,
    type: n.type,
    absoluteBoundingBox: n.bbox,
    characters: n.text,
    style: n.font ? { fontFamily: f.family, fontWeight: f.weight, fontSize: f.size, lineHeightPx: f.lineHeight, letterSpacing: f.letterSpacing } : undefined,
    fills: n.type === "TEXT" ? cssPaint(n.color) : (n.fills ?? []).flatMap(cssPaint),
    strokes: (n.strokes ?? []).flatMap((s) => cssPaint(s.color)),
    strokeWeight: n.strokes?.[0]?.weight,
    ...(Array.isArray(n.radius) ? { rectangleCornerRadii: n.radius } : { cornerRadius: n.radius }),
    effects: (n.effects ?? []).map((e) => ({ type: e.type, color: cssColor(e.color), offset: { x: e.x, y: e.y }, radius: e.blur, spread: e.spread })),
    layoutMode: n.layout?.mode,
    itemSpacing: n.layout?.gap,
    paddingTop: top,
    paddingRight: right,
    paddingBottom: bottom,
    paddingLeft: left,
    children: (n.children ?? []).map((c) => fromFigspec(c, dir)),
  };
}

function rootsOf(json) {
  const fl = json.framelinkExport;
  if (json.nodes && typeof json.nodes === "object") {
    const ids = fl?.rootNodeIds ?? Object.keys(json.nodes);
    return ids.filter((id) => json.nodes[id]?.document).flatMap((id) => expand(json.nodes[id].document, json.nodes[id]));
  }
  const doc = json.document ?? (json.type ? json : null);
  if (!doc) return [];
  return expand(doc, { components: json.components, componentSets: json.componentSets, styles: json.styles });
}
// Páginas e seções do Figma só agrupam: os frames são os filhos delas.
function expand(node, ctx) {
  if (node.visible === false) return [];
  if (["DOCUMENT", "CANVAS", "SECTION"].includes(node.type)) return (node.children ?? []).flatMap((c) => expand(c, ctx));
  return [{ node, ctx }];
}

for (const file of jsonFiles) {
  let json;
  try {
    json = JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));
  } catch {
    continue;
  }
  const isFigspec = Boolean(json.root?.bbox && json.frame);
  if (isFigspec) {
    const dir = dirname(file);
    const root = fromFigspec(json.root, dir);
    const shot = readdirSync(dir).find((n) => /^screenshot(@[\d.]+x)?\.png$/i.test(n));
    if (shot) assets.frameImages[root.id] = { path: relp(join(dir, shot)), scale: Number(/@([\d.]+)x/.exec(shot)?.[1] ?? 1), exists: true };
    assets.folders.add(relp(dir));
    assets.svgCount = svgPaths.size;
    json = { document: root, name: json.meta?.fileName };
  }
  const isFramelink = Boolean(json.framelinkExport);
  const looksFigma = isFramelink || json.document || json.nodes || (json.type && json.children);
  if (!looksFigma) continue;
  const fl = json.framelinkExport ?? {};
  sources.push({ file: relp(file), kind: isFigspec ? "figspec" : isFramelink ? "framelink" : "figma-json", page: fl.pageName ?? null, exportedAt: fl.exportedAt ?? null, errors: fl.errors?.length ?? 0 });
  for (const [id, a] of Object.entries(fl.assets ?? {})) {
    if (a.image) {
      const full = join(dirname(file), a.image);
      assets.frameImages[id] = { path: relp(full), scale: a.imageScale ?? null, exists: existsSync(full) };
    }
    if (a.svg) {
      assets.svgCount++;
      svgPaths.set(id, relp(join(dirname(file), a.svg)));
    }
  }
  for (const [ref, path] of Object.entries(fl.imageFills ?? {})) fillPaths.set(ref, relp(join(dirname(file), path)));
  assets.imageFillCount += Object.keys(fl.imageFills ?? {}).length;
  if (fl.assetsFolder) assets.folders.add(relp(join(dirname(file), fl.assetsFolder)));

  for (const { node, ctx } of rootsOf(json)) {
    const bb = node.absoluteBoundingBox ?? { x: 0, y: 0, width: null, height: null };
    const name = node.name ?? node.id;
    const fileName = `${slug(name)}-${slug(node.id)}.md`;
    const lines = [`# ${clip(name)} (${node.id})`, "", `Fonte: ${relp(file)} · ${px(bb.width)}×${px(bb.height)}`, ""];
    const shot = assets.frameImages[node.id];
    if (shot) lines.push(`Captura: ${shot.path} (escala ${shot.scale ?? "?"}; compare na largura lógica ${px(bb.width)})${shot.exists ? "" : " · arquivo ausente no pacote"}`, "");
    else lines.push("Captura: nenhuma no pacote; peça ou capture o frame para a comparação visual.", "");
    outline(node, bb, opts.depth, lines);
    // Desktop e mobile costumam ter o mesmo nome: a largura (e, se preciso, o ID) separa as contagens.
    let label = `${clip(name, 40)} (${px(bb.width) ?? "?"})`;
    if (labels.has(label)) label = `${label} ${node.id}`;
    labels.add(label);
    walkTokens(node, label, ctx);
    const sections = (node.children ?? [])
      .filter((c) => c.visible !== false)
      .map((c) => `${clip(c.name, 28)} (${c.absoluteBoundingBox ? px(c.absoluteBoundingBox.height) : "?"})`);
    frames.push({ id: node.id, name, width: px(bb.width), height: px(bb.height), type: node.type, file: `frames/${fileName}`, sections, lines });
  }
}

if (!frames.length) fail(`nenhum JSON do Framelink, do figspec ou da API do Figma encontrado em ${relp(input) || input}`);

// ---------- valores próximos ----------
// Mesma regra da fidelidade crítica (references/design.md): diferença de até 1 px, ou de até 2 px
// quando ela for no máximo 10% do valor. Compara com o primeiro valor do grupo, para não encadear
// passos intencionais de uma escala (4, 6, 8…).
function isNear(a, b, maxAbs) {
  const d = Math.abs(b - a);
  return d <= 1 || (d <= maxAbs && d / Math.max(a, b) <= 0.1);
}
function nearNumbers(items, maxAbs) {
  const vals = [...new Set(items.map((i) => i.value).filter((v) => typeof v === "number"))].sort((a, b) => a - b);
  const groups = [];
  let cur = [];
  for (const v of vals) {
    if (cur.length && isNear(cur[0], v, maxAbs)) cur.push(v);
    else {
      if (cur.length > 1) groups.push(cur);
      cur = [v];
    }
  }
  if (cur.length > 1) groups.push(cur);
  return groups;
}
function nearColors(items) {
  const list = items.map((i) => ({ key: i.key, lab: oklab(i.rgb), count: i.count }));
  const groups = [];
  const used = new Set();
  for (let i = 0; i < list.length; i++) {
    if (used.has(i)) continue;
    const g = [list[i]];
    for (let j = i + 1; j < list.length; j++) {
      if (used.has(j)) continue;
      const d = Math.hypot(...list[i].lab.map((v, k) => v - list[j].lab[k]));
      if (d < 0.02) {
        g.push(list[j]);
        used.add(j);
      }
    }
    if (g.length > 1) groups.push(g.map((x) => `${x.key} (${x.count}×)`));
  }
  return groups;
}

const typoItems = typography.sorted();
const near = {
  cores: nearColors(colors.sorted()),
  fontes: nearNumbers(typoItems.map((t) => ({ value: px(t.size) })), 1),
  espacamentos: nearNumbers(spacing.sorted(), 2),
  raios: nearNumbers(radii.sorted(), 2),
};

// ---------- saída ----------
// Apaga só os esboços que uma execução anterior gerou, para não sobrar frame que saiu do pacote.
try {
  for (const f of JSON.parse(readFileSync(join(outDir, "tokens.json"), "utf8")).frames) {
    if (/^frames\/[a-z0-9-]+\.md$/.test(f.file)) rmSync(join(outDir, f.file), { force: true });
  }
} catch {}
mkdirSync(join(outDir, "frames"), { recursive: true });
for (const f of frames) writeFileSync(join(outDir, f.file), `${f.lines.join("\n")}\n`);

const widths = [...new Set(frames.map((f) => f.width).filter(Boolean))].sort((a, b) => b - a);
const frameList = (s) => [...s].slice(0, 4).join(", ") + (s.size > 4 ? ` +${s.size - 4}` : "");
const table = (head, rows) => (rows.length ? [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n") : "_nenhum_");

const md = [
  "# Índice do design",
  "",
  `Gerado por design-index.mjs a partir de ${sources.map((s) => `\`${s.file}\` (${s.kind}${s.page ? `, página ${s.page}` : ""})`).join(", ")}.`,
  "Use este índice e os esboços em `frames/`. Abra o JSON bruto só para a subárvore que faltar.",
  sources.some((s) => s.errors) ? `\n> ${sources.reduce((a, s) => a + s.errors, 0)} nó(s) falharam na exportação; confira esses pontos na captura.` : "",
  "",
  "## Frames",
  "",
  table(["Frame", "ID", "Tamanho", "Seções de topo (altura)", "Esboço"], frames.map((f) => [f.name, f.id, `${f.width}×${f.height}`, clip(f.sections.join(", "), 120), f.file])),
  "",
  `Larguras encontradas: ${widths.join(", ") || "?"} (candidatas a viewports de verificação).`,
  "",
  "## Tokens por frequência",
  "",
  "### Cores",
  "",
  table(["Cor", "Usos", "Papel", "Frames"], colors.sorted().slice(0, 30).map((c) => [c.key, c.count, [...c.roles].join(", "), frameList(c.frames)])),
  "",
  "### Tipografia",
  "",
  table(["Estilo", "Usos", "Estilo do Figma", "Frames"], typoItems.slice(0, 30).map((t) => [t.key, t.count, t.styleName ?? "—", frameList(t.frames)])),
  "",
  "### Espaçamentos (gap e padding de Auto Layout)",
  "",
  spacing.sorted().slice(0, 30).map((s) => `${s.key} (${s.count}×)`).join(" · ") || "_nenhum_",
  "",
  "### Raios e efeitos",
  "",
  `Raios: ${radii.sorted().map((r) => `${r.key} (${r.count}×)`).join(" · ") || "nenhum"}`,
  "",
  `Efeitos: ${effects.sorted().map((e) => `\`${e.key}\` (${e.count}×)`).join(" · ") || "nenhum"}`,
  "",
  `Gradientes (faça em CSS): ${gradients.sorted().slice(0, 12).map((g) => `\`${g.key}\` (${g.count}×)`).join(" · ") || "nenhum"}`,
  "",
  "## Valores próximos (candidatos a unificar)",
  "",
  "Decida com a regra de fidelidade crítica: unifique quando a diferença não for intencional e registre o desvio.",
  "",
  `- Cores: ${near.cores.map((g) => `[${g.join(", ")}]`).join(" ") || "nenhum"}`,
  `- Tamanhos de fonte: ${near.fontes.map((g) => `[${g.join(", ")}]`).join(" ") || "nenhum"}`,
  `- Espaçamentos: ${near.espacamentos.map((g) => `[${g.join(", ")}]`).join(" ") || "nenhum"}`,
  `- Raios: ${near.raios.map((g) => `[${g.join(", ")}]`).join(" ") || "nenhum"}`,
  "",
  "## Componentes do Figma (instâncias)",
  "",
  table(["Componente", "Instâncias", "Frames"], components.sorted().slice(0, 40).map((c) => [c.key, c.count, frameList(c.frames)])),
  "",
  "## Estruturas repetidas sem componente",
  "",
  "Mesmo nome e composição de filhos, repetidos 2 ou mais vezes no mesmo frame ou presentes em 3 ou mais frames. Uma seção que só aparece uma vez em desktop e uma em mobile não entra: é uma variante responsiva.",
  "",
  table(
    ["Exemplo", "Total", "Máx. por frame", "Frames"],
    patterns
      .sorted()
      .filter((p) => p.perFrame >= 2 || p.frames.size >= 3)
      .slice(0, 20)
      .map((p) => [clip(p.sample, 40), p.count, p.perFrame, frameList(p.frames)]),
  ),
  "",
  "## Assets",
  "",
  `- Capturas de frame: ${Object.keys(assets.frameImages).length}${(() => {
    const missing = Object.values(assets.frameImages).filter((s) => !s.exists).length;
    return missing ? ` (${missing} ausente(s) no disco)` : "";
  })()}`,
  `- SVGs exportados: ${assets.svgCount}`,
  `- Imagens de preenchimento: ${assets.imageFillCount}`,
  `- Pastas: ${[...assets.folders].join(", ") || "—"}`,
  "",
].join("\n");

writeFileSync(join(outDir, "index.md"), md);
const toJson = (c) => c.sorted().map(({ frames: f, roles, rgb, byFrame, ...rest }) => ({ ...rest, ...(roles ? { roles: [...roles] } : {}), frames: [...f] }));
writeFileSync(
  join(outDir, "tokens.json"),
  JSON.stringify({ sources, frames: frames.map(({ lines, ...f }) => f), widths, colors: toJson(colors), typography: toJson(typography), spacing: toJson(spacing), radii: toJson(radii), effects: toJson(effects), gradients: toJson(gradients), patterns: toJson(patterns).filter((p) => p.perFrame >= 2 || p.frames.length >= 3), components: toJson(components), near, assets: { ...assets, folders: [...assets.folders] } }, null, 2),
);

console.log(`Índice gerado em ${relp(outDir) || "."}: ${frames.length} frame(s), ${colors.map.size} cores, ${typography.map.size} estilos de texto, ${components.map.size} componentes.`);
