# Divisão do trabalho

Comece sem subagentes. Se o agente não oferecer subagentes ou execução paralela, siga tudo com o agente principal e ignore as partes de delegação. Acione um por vez, salvo quando frentes substanciais puderem avançar de fato em paralelo, sem disputar arquivos, ou quando houver riscos distintos que justifiquem revisões independentes. Se o custo de explicar, duplicar leituras e integrar superar o trabalho separado, não delegue. Faça ajustes localizados e etapas sequenciais com o agente principal.

## Antes de dividir

- O principal coleta o design uma vez, gera o índice com `design-index.mjs`, define tokens e mapa de componentes e só então divide. Passe a cada subagente o caminho do esboço do seu frame (`.figma/index/frames/*.md`), a captura e o mapa de componentes, nunca o JSON bruto. Reserve a sessão de Figma, as instalações, o Git, o build e o preview integrados para o principal. Não peça a subagentes que exportem o mesmo arquivo, instalem dependências, gerenciem o índice Git ou iniciem previews concorrentes.
- Defina um único responsável por arquivo. Mantenha layout, navegação, tokens globais, manifesto, lockfile e configuração Astro com o principal. Combine imports, props e formatos de dados antes de paralelizar. Se um contrato estiver aberto, resolva-o primeiro.

## Escolher modelo, contexto e esforço

Use o modelo geral da sessão para planejamento e implementação de rotina. Reserve um modelo de raciocínio mais capaz e esforço alto para decisões que condicionem várias rotas, componentes compartilhados ou contratos do CMS. O agente principal mantém essas decisões e a integração. Para subagentes, escolha pelas capacidades disponíveis, sem fixar IDs: um modelo geral para implementação, um de raciocínio mais forte para decisões estruturais e um com visão para revisão visual. Se não houver escolha de modelo, use o padrão da sessão.

| Frente | Contexto e escopo | Esforço sugerido |
| --- | --- | --- |
| Inventário, se ainda houver lacunas | Uma área do projeto, mapa parcial e lacunas concretas. Leitura apenas; devolva candidatos a reutilização e riscos de duplicação. | Baixo |
| Implementação por rota ou seção | Esboço do frame, captura, estados, assets, critérios de aceite, tokens e APIs dos componentes compartilhados. Edite somente os arquivos atribuídos. Se precisar mudar um contrato compartilhado, sinalize ao principal antes de criar uma variante. | Médio; baixo só para aplicação mecânica de um padrão definido |
| Conteúdo e CMS, quando aplicável | Campos editáveis, convenções da base, contratos e consumidores. Cuide dos arquivos atribuídos de conteúdo, coleções e configuração editorial. | Médio; alto se houver risco de quebrar slugs ou contratos existentes |
| Revisão visual | Recortes do Figma e capturas do preview no mesmo viewport. Use um modelo com capacidade visual para verificar as diferenças relevantes de hierarquia, proporção e comportamento responsivo. | Médio |
| Revisão estrutural | Diff, contratos afetados e mapa de componentes. Use um modelo geral para verificar duplicação, semântica e regressões, sem reler o Figma. | Médio; alto para regressões difíceis de isolar |

Acione só a revisão que corresponda ao risco; use as duas em paralelo apenas quando ambos os riscos justificarem revisão independente. Revisores trabalham sem editar e entregam apenas achados verificáveis e a menor correção útil. Compartilhe as capturas e os resultados dos checks já executados. Não repita o build por revisor; após correções, rode novamente só as verificações afetadas.

Quando a ferramenta permitir, parta sem histórico para tarefas delimitadas. Passe um briefing curto: **resultado esperado → arquivos permitidos → contratos e evidências → critérios de aceite → formato de retorno**. Envie capturas só a quem precise conferir o visual; envie diffs e contratos à revisão estrutural. Compartilhe decisões essenciais no briefing em vez de encaminhar toda a conversa. Sem controles de modelo ou esforço, use o padrão da sessão.

Por exemplo, duas páginas com o mesmo cabeçalho podem ser implementadas em paralelo depois de combinar como vão usar o layout e os componentes comuns. Um ajuste isolado no hero fica com o agente principal.

Peça a implementadores os arquivos alterados, os checks pertinentes e os bloqueios. Peça a revisores somente achados com localização, evidência, impacto e menor correção; aceite “sem achados” se for o resultado. Reaproveite o mesmo implementador para uma correção que dependa do contexto que ele já tem. O principal revisa o diff integrado, executa a validação final e conduz a oferta de Lighthouse.
