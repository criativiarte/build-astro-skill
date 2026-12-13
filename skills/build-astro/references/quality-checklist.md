# Checklist de qualidade

Use as seções que o escopo exige. Depois de uma correção, repita só as verificações afetadas. Na entrega, separe aprovado, falha preexistente e não verificado (com o motivo).

## Código e build

- `npm run check` e `npm run build`, ou os scripts equivalentes do projeto. Revise o diff, o lockfile e avisos novos.
- `node scripts/check-site.mjs` antes e depois do build. Resolva placeholders, TODO, arquivos ainda idênticos ao starter, `<img>` cru, imagens em `public/`, assets e ícones sem uso, e valores soltos que repetem (vire token). Justifique o que ficar: o script sai com código 1 enquanto houver achados, inclusive pendências declaradas e a origem local num build de verificação.
- Preview do build (`npm run preview` no starter): confira URLs reais, `base`, rotas e assets afetados e o fluxo principal de interação.

## Design

- Compare o preview com cada frame na largura lógica do frame (as larguras do índice) e numa largura intermediária de tablet. Confira hierarquia, alinhamento, espaçamentos, proporção e recorte das imagens, quebras de linha e overflow.
- Confira se cada desvio do Figma está na lista de desvios com o motivo, e se não há desvio sem registro.
- Ícones: desenho completo, variante certa, tamanho e cor consistentes.
- Componentes: o mesmo padrão visual usa o mesmo componente; nenhuma cópia com pequenas diferenças.

## Acessibilidade

- Teclado nos fluxos afetados: ordem, foco visível e não encoberto por elementos fixos.
- Nomes acessíveis, contraste, hierarquia de títulos, landmarks, labels, `alt` e mensagens de erro de formulário.
- Tipografia computada: tamanho, entrelinha e contraste de texto corrido, apoio e títulos. Use 16 px no corpo como referência de triagem, não como reprovação automática.
- Texto ampliado a 200% pelo zoom do navegador sem perda de conteúdo nem sobreposição ([WCAG 2.2, Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)). Animações com e sem `prefers-reduced-motion`. Alvos de toque adequados.

## Conteúdo, CMS e SEO

- Valores que deveriam vir do CMS não ficaram fixos nem duplicados. Com dados representativos (inclusive uma imagem real quando o schema aceita mídia), uma mudança na fonte aparece em todos os consumidores, e painel e schema aceitam os mesmos dados. Não publique entradas de teste.
- Configuração servida em `/admin/`: repositório, branch, título e “Ver site”. Sem acesso à interface, confira o arquivo e informe que o clique não foi testado.
- Na saída: título e descrição por página, canonical (ausente em páginas `noindex`, como 404 e obrigado), Open Graph, `robots.txt`, sitemap e `llms*.txt`. Rascunhos e `/admin/` fora dos índices. Sem blog, nenhuma rota, link ou entrada de posts.
- Não chame a saída de pronta para publicar se ela depender de origem local, dados pendentes ou integrações não configuradas.

## Mídia

- Imagens saem de `src/assets/` processadas pelo Astro. Nas principais, confira `srcset`, `sizes` e o arquivo carregado em celular, tablet e desktop, além de dimensões, recorte, `alt` e prioridade.
- Fontes autohospedadas só com os pesos usados. Gradientes e sobreposições em CSS.
