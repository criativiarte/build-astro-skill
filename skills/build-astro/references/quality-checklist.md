# Checklist de qualidade

## Verificar código e build

- Use os comandos existentes de lint, formatação em modo de verificação, testes e checagem de tipos pertinentes. Antes de uma alteração ampla em projeto existente, execute as verificações relevantes para registrar falhas preexistentes, se for viável.
- Execute checagem de tipos e build de produção separadamente quando o script de build não incluir ambas. Confirme que a infraestrutura tem acesso às dependências necessárias na etapa correta. Revise o diff, o lockfile e os avisos introduzidos.
- Use o build no preview do projeto ou na forma suportada pelo adapter. Confira as URLs reais, incluindo `base`, e que as rotas e os assets afetados carregam corretamente. Em SSR, registre limitações do adapter ou dos dados locais quando impedirem a verificação. Valide ao menos o fluxo de interação principal afetado, com foco em preservar contratos existentes.

## Verificar conteúdo e configuração

- Em sites novos, confira campos obrigatórios vazios e procure valores temporários no código, na configuração e na saída gerada: nome do template, domínio, dados do CMS, Lorem Ipsum, contatos, links, mídias, scripts e IDs de exemplo. Revise manifesto e lockfile quando registrarem o nome do pacote, além de favicon, metadados sociais, canonicals, sitemap, robots e arquivos de indexação. Substitua ou retire exemplos em uso. Sugestões opcionais do starter podem permanecer como documentação, fixtures ou configuração inativa, sem aparecer como dados reais do site ou do painel entregue.
- Quando houver CMS, inspecione a configuração realmente servida em `/admin/` e confira onde “Ver site” aponta no preview. Confira também os links de entradas que tiverem preview configurado. Se a interface estiver inacessível, verifique a configuração efetiva e informe que o clique não foi testado. Não apresente a saída como pronta para publicar se ainda depender de origem local ou de dados ou integrações indispensáveis que estejam pendentes.
- Compare o resultado com o inventário editorial. Procure valores que deveriam vir do CMS, mas ficaram fixos ou duplicados nos componentes. Com dados locais representativos, confirme que uma alteração na fonte aparece em todos os consumidores previstos e que a configuração do CMS e o schema do Astro aceitam os mesmos dados. Não publique entradas de teste.

## Verificar design e acessibilidade

- Confira celular, tablet e desktop nas interfaces afetadas. Compare o preview com o Figma no mesmo viewport quando houver frame correspondente. Verifique overflow, textos longos, proporção e posição dos assets, listas e estados alterados. Limite a revisão às rotas solicitadas e aos consumidores dos componentes compartilhados que foram alterados.
- Em revisões visuais, confira no desktop e no celular se a ordem das seções e a organização original foram preservadas. Compare os ícones com a referência; verifique desenho completo, variante correta e consistência visual. Nos controles afetados, confirme tamanho de alvo para toque, hover e foco visível, e teste as transições com e sem movimento reduzido. Registre as diferenças intencionais do Figma e o motivo.
- Sempre inclua a tipografia ao verificar as interfaces afetadas no preview. Em amostras de texto corrido, apoio e títulos, confira tamanho computado, entrelinha, contraste, caixa do texto conforme o Figma, quebras e cortes. Use 16 px CSS no zoom padrão como referência de triagem para corpo, não como reprovação automática. Em largura estreita, teste também textos longos reais ou representativos.
- Confira a ampliação do texto a 200% no preview sem perda de conteúdo nem funcionalidade. Use o zoom do navegador e verifique se mudanças de breakpoint não anulam o aumento. Observe se títulos, rótulos e botões podem quebrar em mais linhas sem cortes ou sobreposições. Se não for possível verificar no ambiente, registre a pendência. [WCAG 2.2 — Redimensionamento de texto](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- Navegue por teclado nos fluxos afetados. Confira se o foco permanece visível e livre de sobreposição por elementos fixos. Verifique ordem de navegação, nomes acessíveis, contraste, hierarquia de títulos, landmarks, labels e texto alternativo. Confira movimento reduzido quando houver animação. Em formulários, exercite validação e mensagens de erro com os recursos já disponíveis no projeto. Verifique semântica e conteúdo antes de oferecer Lighthouse.
- Confira metadados, links internos, canonical e JavaScript no cliente nas rotas alteradas, quando aplicável.
- Corrija regressões introduzidas pela implementação e repita as verificações pertinentes. Registre separadamente resultados aprovados, falhas preexistentes e verificações não executadas, com o motivo. Siga o fluxo opcional de auditoria indicado em `SKILL.md` depois desta etapa.

## Conferir mídia e dependências visuais

- No código e no preview, confirme que as imagens do site saem de `src/assets/` e são processadas pelo Astro. Nas imagens responsivas mais relevantes, confira o `srcset`, o `sizes` e o arquivo realmente carregado em celular, tablet e desktop. Verifique dimensões, recorte, `alt` e prioridade de carregamento. Confira que gradientes e sobreposições reproduzíveis estão em CSS.
- Verifique `astro-icon` e a origem das coleções `@iconify-json/*`. Confira que os ícones locais são os SVGs corretos, que as fontes usadas são autohospedadas pela API quando possível e que não sobraram imagens, ícones ou pacotes sem uso dentro do escopo. Registre exceções justificadas.
