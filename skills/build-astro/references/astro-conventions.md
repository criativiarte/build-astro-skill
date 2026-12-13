# Convenções Astro

As versões vêm do lockfile do starter ou do projeto. Não atualize pacotes fora do pedido. Para site sem template, veja [Sem template](no-template.md).

## APIs nativas

- Componentes `.astro` com props tipadas (`interface Props`) e slots. HTML e CSS para navegação e interações básicas (`<details>`, `:target`, `popover`). Para mais, um script Astro pequeno ou uma ilha com a diretiva `client:*` mais tardia que funcione (`client:visible`, `client:idle`).
- Tailwind v4 pelo `@tailwindcss/vite`, com tokens no `@theme` e aliases de fonte no `@theme inline`. Classes compartilhadas em `@layer components` só para padrões realmente repetidos.
- Content Collections em `src/content.config.ts`, loaders `glob()` ou `file()`, `astro/zod` e leitura tipada de `astro:content`.
- Páginas novas em SSG. Preserve SSR e prerender existentes. Recursos experimentais, novos adapters, APIs de backend e View Transitions só sob pedido.

## Mídia, ícones e fontes

- **Imagens:** em `src/assets/`, com nomes em kebab-case, renderizadas por `Image` (ou `Picture`) de `astro:assets`, inclusive em fundos. `public/` só para arquivos que exigem URL fixa (favicon, arquivos do CMS). Em Markdown, use a sintaxe de imagem processada pelo Astro.
- **Responsividade:** reserve dimensões ou proporção, ajuste recorte e posição ao design e dê `alt` conforme a função (vazio quando decorativa). Para imagens fluidas, use `layout`/`widths` e `sizes` coerentes com a largura renderizada em cada faixa. Só a imagem crítica da primeira tela ganha prioridade (`loading="eager"`, `fetchpriority="high"`); as demais carregam sob demanda.
- **Efeitos:** gradientes, máscaras, sobreposições e filtros em CSS, sem achatar texto ou controles na imagem. Mantenha o efeito no arquivo só quando ele fizer parte da arte original.
- **Ícones:** `Icon` de `astro-icon/components`. Identifique família e variante no Figma; havendo correspondência, instale só a coleção `@iconify-json/*` usada e use `coleção:nome`. Sem correspondência, use o SVG exportado em `src/assets/icons/`. Não redesenhe ícones de memória. Ícone decorativo com `aria-hidden="true"`; controle sem texto visível com nome acessível.
- **Fontes:** autohospedadas pela Fonts API do Astro, com `<Font />` no head compartilhado, só os pesos, estilos e subconjuntos usados, e preload só da fonte crítica. Fonte indisponível ou sem licença: use uma alternativa permitida e registre a diferença.
- **Limpeza:** antes da entrega, remova imagens, SVGs e coleções de ícones comprovadamente sem uso. O `check-site.mjs` lista candidatos; confirme imports, CSS, metadados, dados do CMS e referências dinâmicas antes de apagar. Não apague mídia editorial nem arquivos do usuário.

## Dependências e execução

- Um gerenciador e um lockfile por projeto. Instale com o lockfile (`npm ci`). Lint, formatação, TypeScript, checagem de tipos e testes em `devDependencies`; o que o runtime SSR exige em `dependencies`.
- Para verificar, use os scripts do projeto e o preview do build. No starter, `npm run preview` roda o runtime local da Cloudflare. Rode servidores em segundo plano quando o agente permitir, e encerre só os processos que você iniciou. Use o endereço que o servidor imprimir: com a porta 4321 ocupada, o Astro passa para a seguinte, e a 4321 pode responder com outro site.
- `astro build --timings` ajuda a investigar builds lentos. [CLI Astro](https://docs.astro.build/en/reference/cli-reference/) · [Astro com IA](https://docs.astro.build/en/guides/build-with-ai/)
