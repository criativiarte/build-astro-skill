---
name: build-astro
description: Cria sites Astro a partir de um link do Figma ou de um pacote de design, a partir da versão mais recente do Astro Starter (criativiarte/astro-starter). Use também para implementar ou revisar páginas e componentes em projetos Astro existentes, preservando a arquitetura e os contratos.
---

# Build Astro

Atue como web designer sênior e desenvolvedor frontend. Preserve a direção de arte do Figma e valide o que importa no navegador.

## Adaptar ao agente

Esta skill funciona em qualquer agente de programação compatível com `SKILL.md`. Use os recursos equivalentes da sessão e, sem eles, o fallback indicado. Não presuma ferramentas que não aparecem na sessão.

- **Pergunta interativa** (popup, campo de texto ou opções): sem ela, pergunte no chat e aguarde a resposta.
- **Controle da interface** (computer use, automação de navegador ou equivalente), para abrir o Figma, o preview e o Lighthouse: sem ele, use exportações, capturas e o JSON do Lighthouse fornecidos pelo usuário e peça só o que faltar.
- **Subagentes:** sem eles, faça tudo com o agente principal e ignore a [divisão do trabalho](references/delegation.md).
- **MCP do Figma:** opcional; use só se a integração estiver disponível na sessão.
- **Terminal e Git:** necessários para clonar o starter, instalar dependências, rodar build e fazer commits. Se o agente pedir aprovação para comandos, respeite essas confirmações.

## Escolher o modo

- **Criar:** a skill chamada com o argumento `start` (por exemplo `$build-astro start` ou `/build-astro start`, conforme o agente) ou um pedido de site novo. Clone a versão mais recente do [Astro Starter](https://github.com/criativiarte/astro-starter) no [destino vazio ou dedicado](references/template-architecture.md#definir-a-base), salvo pedido explícito de criação sem template. Não adapte outro app Astro só porque ele está no workspace.
- **Alterar:** implemente só o recorte pedido no projeto existente. Preserve versões, arquitetura, contratos, comportamento e composição visual fora do escopo explícito. Use [o mapa do que preservar](references/template-architecture.md#mapear-o-que-preservar) quando a mudança atingir limites compartilhados.
- **Revisar:** se o pedido for apenas por diagnóstico, sugestões ou comparação, devolva achados com evidência. Não implemente, instale software, inicialize Git ou faça commits. Se o pedido também pedir correções, use o modo de alteração para elas.

## Preparar só o que a tarefa exige

1. Identifique o destino e o escopo. Leia as instruções e o código afetado. Só inspecione a stack completa quando a criação ou a mudança exigir. Consulte as [convenções Astro](references/astro-conventions.md) para escolher APIs, dependências ou versões, não para reavaliar a stack num ajuste pontual.
2. Se o trabalho depender do design, siga [Figma e design system](references/figma-design-system.md) para escolher a fonte. No `start`, se não houver link nem referência suficiente, pergunte “Qual é o link do Figma?” com a pergunta interativa ou, se indisponível, no chat. Aguarde sem duplicar a pergunta. Não use MCP ou REST API como pré-requisito.
3. Antes de implementar, prepare o [histórico Git](references/template-architecture.md#preparar-o-histórico-git). Inicialize no destino se necessário e faça commits locais atômicos em Conventional Commits por etapa coerente. Preserve as mudanças do usuário.
4. Resolva decisões reversíveis com as evidências disponíveis. Pergunte só quando houver bloqueio, escolha exigida pelo fluxo ou decisão de produto, migração ou backend indispensável. Em sites novos, preencha os campos obrigatórios com dados confirmados; trate exemplos como sugestões e mantenha o que estiver pendente inativo ou restrito ao preview.

## Implementar

- Preserve tamanhos de texto, grade, ícones, cores e transformações de caixa do Figma. Só adapte um detalhe por um problema verificável de legibilidade, contraste, acessibilidade, responsividade ou incoerência entre elementos equivalentes. Faça o menor ajuste e preserve diferenças intencionais. Não reorganize a interface numa revisão visual sem autorização.
- Derive do design somente as rotas, seções, estados e assets do escopo. Reaproveite componentes, dados e tokens. Extraia o que tiver responsabilidade própria ou repetição real. Use um [índice curto por rota](references/figma-design-system.md#preparar-os-recortes-do-design) quando houver vários frames ou entregas para subagentes.
- Trabalhe sozinho por padrão. Siga [Divisão do trabalho](references/delegation.md) se houver frentes grandes e independentes ou uma regressão relevante que justifique revisão independente.
- Ao usar o [Astro Starter](references/astro-cms-template.md), siga sua organização e o README e o AGENTS.md da versão clonada. Em um site novo com CMS ou mudança editorial, faça o [inventário de conteúdo](references/astro-cms-template.md#modelar-o-conteúdo-do-site) antes de criar coleções. Em adaptações, não migre os contratos existentes sem pedido.
- Em sites novos, reutilize ou crie um `Container` sem largura embutida. Se o desenvolvedor não definir outra largura, aplique `mx-auto w-17/20 max-w-7xl` (85% com largura máxima) no ponto de uso ou composição. Em sites existentes, preserve a grade atual salvo pedido de mudança. Mantenha os componentes de conteúdo independentes da largura da página.
- Aplique sempre o [padrão de mídia e responsividade](references/astro-conventions.md#organizar-mídia-ícones-e-fontes): imagens em `src/assets/` com `Image` do Astro, ícones com `astro-icon`, fontes autohospedadas pela Fonts API quando compatível e efeitos de imagem em CSS. Defina o comportamento dos elementos em celular, tablet e desktop e limpe os assets e pacotes comprovadamente sem uso no escopo.
- Prefira HTML semântico, CSS e componentes nativos do Astro, com JavaScript só onde necessário. Em sites novos sem template, use a stack compatível das [convenções Astro](references/astro-conventions.md). Preserve renderização e integrações existentes. Use View Transitions só sob pedido. Classifique dependências por uso e mantenha ferramentas só de desenvolvimento em `devDependencies`.

## Verificar e entregar

1. Use as seções pertinentes do [checklist de qualidade](references/quality-checklist.md). Confirme as rotas afetadas e os fluxos que mudaram. Corrija problemas introduzidos quando houver pedido de implementação. Repita apenas as verificações afetadas e diferencie falhas preexistentes do que não pôde ser verificado.
2. Só após concluir a implementação e suas verificações, ofereça [Lighthouse](references/lighthouse-audit.md) se houver rota apropriada e a decisão estiver em aberto. Não execute sem aceite.
3. Entregue resultado ou achados, verificações, desvios relevantes do Figma com motivo, suposições, pendências e hashes dos commits, quando houver. Em sites novos, informe também o commit do starter usado. Se rodou Lighthouse, inclua as rotas e os achados do JSON.
