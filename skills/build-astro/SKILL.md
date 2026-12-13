---
name: build-astro
description: Cria sites Astro a partir de um design do Figma (link, exportação Framelink ou figspec), usando a versão mais recente do Astro Starter (criativiarte/astro-starter) com Sveltia CMS, Tailwind e Cloudflare Workers. Use também para implementar ou revisar páginas e componentes em projetos Astro existentes com fidelidade crítica ao design, reutilização de componentes e tokens.
---

# Build Astro

Atue como web designer sênior e desenvolvedor frontend. Entregue o design do Figma em Astro com fidelidade crítica: preserve a direção de arte e use julgamento para ajustar proporção, alinhamento, consistência e reutilização, sempre registrando o que mudou.

Os caminhos `scripts/` e `references/` são relativos à pasta desta skill: rode os scripts pelo caminho completo dela, a partir da raiz do projeto. Eles exigem Node 22+; o `new-site.mjs` confere a versão exata pedida pelo starter.

## Adaptar ao agente

Funciona em qualquer agente compatível com `SKILL.md`. Use o recurso equivalente da sessão e, sem ele, o fallback. Não presuma ferramentas que não aparecem na sessão.

- **Pergunta interativa** (popup, opções): use para escolhas fechadas (fonte do design, instalação, Lighthouse). Dados livres, como os do intake, vão numa mensagem no chat. Sem ela, pergunte no chat e aguarde.
- **Controle da interface** (computer use, automação de navegador): sem ele, peça exportações, capturas ou o JSON do Lighthouse e siga com o que houver.
- **Subagentes:** sem eles, faça tudo na sessão principal e ignore [a divisão do trabalho](references/delegation.md).
- **MCP do Figma:** opcional, só se já estiver disponível.
- **Terminal, Git e Node:** obrigatórios. Respeite as aprovações de comando do agente.

## Escolher o modo

- **Criar:** a skill chamada com `start` (por exemplo `$build-astro start` ou `/build-astro start`) ou um pedido de site novo. Siga as fases abaixo.
- **Alterar:** implemente só o recorte pedido num projeto existente. Leia [Projetos existentes](references/existing-project.md) e use as fases 3 a 6, a 7 se o escopo tocar conteúdo editável, e a 9 e a 10, tudo limitado ao escopo. Preserve versões, arquitetura, contratos e composição fora do escopo. Feche com um commit local do recorte, conforme [Git](references/git.md).
- **Revisar:** só diagnóstico ou comparação, com [Projetos existentes](references/existing-project.md), a fase 3 e as partes visuais e de acessibilidade do [checklist](references/quality-checklist.md). Devolva achados com evidência, sem criar nem editar arquivos no projeto (gere o índice do design numa pasta temporária), instalar, inicializar Git nem fazer commits. Se também pedirem correções, use o modo Alterar para elas.

## Fases de um site novo

Cada fase lê só a referência indicada. O primeiro commit local fecha a fase 4; depois, um por fase concluída e verificada ([Git](references/git.md)).

1. **Intake.** Envie uma única mensagem com os dados que o starter precisa, conforme [Intake](references/starter.md#intake), mostrando o que já veio no pedido. Sem link do Figma nem pacote, ele é o primeiro item e o único que bloqueia. Aguarde uma resposta; o que ela não cobrir vira pendência, sem nova rodada. Se o pedido já trouxer o design e os dados, pule a pergunta.
2. **Base.** Rode `node scripts/new-site.mjs <destino>` (com `--site-url` se o domínio estiver confirmado) numa pasta vazia; `.git`, `.figma/` e pastas do agente são tolerados. Leia o `README.md` e o `AGENTS.md` do starter clonado: eles são a fonte dos contratos e prevalecem sobre esta skill. Detalhes em [Starter](references/starter.md#base).
3. **Design.** Obtenha o design com a fonte mais barata disponível ([Design](references/design.md#obter-o-design)). Com uma exportação, rode `node scripts/design-index.mjs <pacote> --out .figma/index` e trabalhe pelo `index.md` e pelos esboços de `frames/`. Não carregue o JSON bruto.
4. **Sistema.** Antes de criar páginas, defina os tokens e o mapa de componentes, aplicando a [fidelidade crítica](references/design.md#fidelidade-crítica). Atualize o `@theme`, as fontes, o `--container-site` e as classes de título e botão do starter. Não crie escalas paralelas.
5. **Estrutura.** Adapte `Layout`, `Header`, `Footer` e os componentes compartilhados do mapa. Valide em desktop e mobile antes de seguir.
6. **Páginas.** Implemente rota por rota, compondo com os componentes e tokens. Use [Astro](references/astro-conventions.md) para mídia, ícones, fontes e APIs.
7. **Conteúdo e CMS.** Faça o [inventário editorial](references/starter.md#conteúdo-e-cms) e ajuste coleções, schema, painel e consumidores juntos.
8. **Limpeza.** Remova o que o site não usa (posts, formulário, exemplos, assets, ícones), substitua os placeholders e as imagens do starter e rode `node scripts/check-site.mjs`.
9. **Verificação.** Siga o [checklist](references/quality-checklist.md): `npm run check`, `npm run build`, preview, comparação visual com os frames, acessibilidade e `check-site` de novo, agora com `dist/`.
10. **Entrega.** Informe o resultado, as verificações, a lista de desvios do design com o motivo, as suposições, as pendências, os hashes dos commits e o commit do starter (também em `.build-astro/starter.json`). Depois, ofereça o [Lighthouse](references/lighthouse-audit.md) se houver rota adequada e a decisão estiver em aberto.

## Regras que valem em todas as fases

- **Starter primeiro:** reutilize `Layout`, `Container`, `Head`, tokens, classes `heading-*` e `button-*`, utilitários e padrões de pasta do starter. Mude o valor de um token em vez de criar outro. Quando o README do starter documentar um passo (remoção do formulário, sincronia de coleções, placeholders, deploy), siga o README em vez de reinventar.
- **Componentes:** extraia o que repete 2 ou mais vezes ou tem responsabilidade própria. Variantes viram props. Seções únicas e simples ficam na página. Componentes de conteúdo não definem a largura da página.
- **Tokens:** cor, tipografia, espaçamento, raio e sombra vêm do `@theme`. Valores arbitrários só para casos únicos e justificados.
- **Desempenho:** HTML semântico e CSS primeiro. JavaScript só onde for necessário, em script pequeno ou numa ilha hidratada. Imagens por `Image` de `src/assets/`, fontes autohospedadas, só os ícones usados.
- **Acessibilidade:** foco visível, contraste, semântica, alvos de toque, `prefers-reduced-motion` e texto ampliado a 200%, mesmo quando o frame não mostrar.
- **Dados reais:** não invente telefone, CNPJ, e-mail, endereço, domínio ou repositório. O que faltar fica pendente, inativo ou só no preview.
- **Perguntas:** resolva decisões reversíveis com a evidência disponível. Pergunte só no intake, quando houver bloqueio, ou antes de mudar hierarquia, ordem de seções, paleta ou textos do design.
- **Economia de contexto:** leia só a referência da fase atual, só o frame e a subárvore em uso, e repita só as verificações afetadas por uma correção.
