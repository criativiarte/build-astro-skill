import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import llms from 'astro-llms-md';
import icon from 'astro-icon';
import { readFileSync, writeFileSync } from 'node:fs';
import { SITE_DESCRIPTION, SITE_TITLE } from './src/consts';

// Preencha com a URL pública confirmada. Para preview sem domínio, informe
// ASTRO_PREVIEW_ORIGIN com a origem local real; não publique esse build.
const publicSite = '';
const previewOrigin = process.env.ASTRO_PREVIEW_ORIGIN?.trim();
const site = publicSite.trim() || previewOrigin;
const missing = [];
if (!SITE_TITLE.trim()) missing.push('SITE_TITLE em src/consts.ts');
if (!SITE_DESCRIPTION.trim()) missing.push('SITE_DESCRIPTION em src/consts.ts');
if (!site) missing.push('publicSite em astro.config.mjs (ou ASTRO_PREVIEW_ORIGIN para preview)');
if (missing.length) {
  throw new Error(`Preencha a configuração do site: ${missing.join('; ')}.`);
}
if (!site || !URL.canParse(site) || !['http:', 'https:'].includes(new URL(site).protocol)) {
  throw new Error('A URL do site precisa ser absoluta e usar HTTP ou HTTPS.');
}
if (!publicSite.trim()) {
  const preview = new URL(site);
  if (preview.origin !== site.replace(/\/$/, '') || !['localhost', '127.0.0.1', '[::1]'].includes(preview.hostname)) {
    throw new Error('ASTRO_PREVIEW_ORIGIN deve ser a origem local do preview, sem caminho.');
  }
}

export default defineConfig({
  site,
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Atkinson Hyperlegible',
      cssVariable: '--font-atkinson',
      weights: [400, 700],
      styles: ['normal'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: [400, 700],
      styles: ['normal'],
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  ],
  integrations: [
    icon({ iconDir: './src/assets/icons' }),
    sitemap({
      // Exclui qualquer página marcada com noindex no HTML gerado.
      filter: (page) =>
        !/<meta[^>]+name="robots"[^>]+noindex/i.test(
          readFileSync(`dist${new URL(page).pathname}index.html`, 'utf8'),
        ),
    }),
    llms({
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      exclude: ['500', '500.html', 'admin'],
    }),
    {
      name: 'llms-utf8',
      hooks: {
        'astro:build:done': () => {
          // Identifica o UTF-8 ao abrir os arquivos de texto no navegador.
          for (const file of ['dist/llms.txt', 'dist/llms-full.txt']) {
            writeFileSync(file, '\uFEFF' + readFileSync(file, 'utf8'));
          }
        },
      },
    },
  ],
  output: "static",
  compressHTML: true,
  prefetch: {
    prefetchAll: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
