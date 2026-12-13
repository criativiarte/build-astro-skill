<h1><img src=".github/assets/cover.svg" alt="Build Astro" width="100%"></h1>

Skill para agentes de programação transformarem designs do Figma em sites Astro, a partir da versão mais recente do [Astro Starter](https://github.com/criativiarte/astro-starter), com Sveltia CMS, Tailwind e deploy no Cloudflare Workers. Também implementa ou revisa páginas em projetos Astro existentes.

> [!TIP]
> Comece abrindo uma pasta vazia no seu agente e enviando `/build-astro start` (Claude Code) ou `$build-astro start` (Codex). A skill pede os dados do site numa única mensagem, confirma só as escolhas que dependem de você (como consultar o Figma e, se faltar algo, a instalação do plugin) e segue sozinha até a entrega.

## Sumário

- [Como funciona](#como-funciona)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Uso](#uso)
- [Fidelidade crítica ao design](#fidelidade-crítica-ao-design)
- [O que você recebe](#o-que-você-recebe)
- [Scripts](#scripts)
- [Auditoria Lighthouse](#auditoria-lighthouse)
- [Solução de problemas](#solução-de-problemas)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Contribuições](#contribuições)

## Como funciona

Um site novo passa por dez fases. Cada uma lê só a referência de que precisa, para gastar menos tokens, e, a partir do sistema de design (fase 4), cada fase termina num commit local.

```mermaid
flowchart LR
  A[1. Intake] --> B[2. Base]
  B --> C[3. Design]
  C --> D[4. Sistema]
  D --> E[5. Estrutura]
  E --> F[6. Páginas]
  F --> G[7. Conteúdo e CMS]
  G --> H[8. Limpeza]
  H --> I[9. Verificação]
  I --> J[10. Entrega]
```

| Fase | O que acontece |
| --- | --- |
| 1. Intake | Uma única mensagem: link do Figma, como consultá-lo, nome, domínio, repositório do CMS, blog, formulário, WhatsApp e conteúdo editável. O que você não souber fica pendente ou segue um padrão seguro. |
| 2. Base | Clona o starter, registra o commit usado, inicia o Git, protege `.figma/` do versionamento e instala as dependências. |
| 3. Design | Lê o Figma pela fonte mais barata (pacote exportado, Framelink, MCP ou inspeção) e gera um índice compacto do design. |
| 4. Sistema | Define cores, tipografia, espaçamentos e larguras nos tokens do starter e monta o mapa de componentes. |
| 5. Estrutura | Adapta layout, cabeçalho, rodapé e componentes compartilhados. |
| 6. Páginas | Implementa rota por rota, compondo com os componentes e tokens. |
| 7. Conteúdo e CMS | Cria as coleções que a equipe vai editar no painel e remove as que não servem. |
| 8. Limpeza | Remove exemplos, recursos e assets sem uso e substitui os placeholders. |
| 9. Verificação | Checagem de tipos, build, preview, comparação com o Figma e acessibilidade. |
| 10. Entrega | Resumo com verificações, desvios do design, pendências e commits. Oferece a auditoria Lighthouse. |

Em um projeto existente, a skill pula o intake e a base, só mexe no CMS quando o escopo envolve conteúdo editável, implementa só o que foi pedido, preserva a arquitetura, as versões e os contratos do projeto e fecha com um commit local do recorte.

## Requisitos

- Um agente de programação com suporte a skills (`SKILL.md`), como Codex, Claude Code, Cursor, GitHub Copilot, Gemini CLI ou OpenCode.
- Terminal, Git e Node.js na versão pedida pelo starter (campo `engines` do `package.json`; hoje, 22.23.4 ou superior). O `new-site.mjs` confere antes de instalar.
- Acesso ao GitHub e ao registro do npm para criar o site.
- Acesso de leitura ao arquivo do Figma.

Opcional, mas recomendado: o plugin [Framelink Exporter](https://github.com/MiHarsh/Figma-local-MCP#2-install-the-figma-plugin) no Figma Desktop. Ele exporta medidas e assets de vários frames de uma vez, o que deixa a implementação mais fiel e mais barata. Só o plugin é necessário; o servidor MCP não é usado. Sem ele, a skill inspeciona o Figma pela interface, se o agente controlar o computador ou o navegador, ou pede capturas e exportações.

## Instalação

A forma mais simples, em qualquer agente, é a CLI [`skills`](https://github.com/vercel-labs/skills). Ela detecta os agentes instalados e copia a skill para a pasta certa:

```bash
npx skills add criativiarte/build-astro-skill
```

Use `-g` para instalar para todos os seus projetos e `-a <agente>` para escolher um agente específico.

Para instalar manualmente, copie a pasta [`skills/build-astro`](skills/build-astro) inteira para a pasta de skills do seu agente:

| Agente | Somente um projeto | Todos os projetos |
| --- | --- | --- |
| Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode e outros que leem `.agents` | `.agents/skills/build-astro/` | `~/.agents/skills/build-astro/` |
| Claude Code | `.claude/skills/build-astro/` | `~/.claude/skills/build-astro/` |

Os caminhos variam entre agentes e versões; se a skill não aparecer, confira a documentação do seu agente. No Codex, você também pode usar `$skill-installer` com a URL da pasta. O arquivo `agents/openai.yaml` só define nome e prompt padrão na interface do Codex; os outros agentes o ignoram.

## Uso

### Criar um site

| Agente | Comando |
| --- | --- |
| Codex | `$build-astro start` |
| Claude Code | `/build-astro start` |
| Outros | `Use a skill build-astro para começar um site novo` |

Você pode já mandar o link e os dados que tiver:

```text
/build-astro start
Figma: https://www.figma.com/design/<arquivo>?node-id=<frame>
Site: Estúdio Aurora, estudioaurora.com.br
Sem blog. Com formulário de contato. Projetos editáveis no painel.
```

Se você tiver um ZIP do Framelink ou um pacote figspec, anexe ou indique o caminho (por exemplo em `.figma/` dentro da pasta do site): a skill usa o pacote sem reabrir o Figma. Quando houver só o link, ela pergunta, junto com o intake, como você prefere consultar o design e, se faltar o plugin, se você mesmo instala, se ela instala ou se segue sem instalar.

O que você não responder segue um padrão seguro: sem domínio, o build usa a origem local só para verificar; blog e formulário ficam apenas se o Figma tiver telas para eles; o WhatsApp fica desativado sem telefone.

### Alterar um projeto existente

Indique o escopo e o frame:

```text
Use a skill build-astro para implementar a página de serviços neste projeto.
Figma: <link do frame com node-id>
```

### Revisar sem alterar

```text
Use a skill build-astro para comparar a home com o Figma e listar as diferenças. Não altere nada.
Figma: <link do frame>
```

A revisão devolve achados com local, evidência, impacto e a menor correção, sem editar, instalar nem fazer commits.

## Fidelidade crítica ao design

A skill preserva a direção de arte do Figma (hierarquia, composição, paleta, tipografia e textos) e corrige o que um designer atento corrigiria na passagem para o código:

| Ajusta sozinha | Pergunta antes |
| --- | --- |
| Valores quase iguais viram um token (por exemplo, espaçamentos 23, 24 e 25 → 24) | Mudar ordem ou hierarquia das seções |
| Elementos que quase se alinham passam a alinhar | Trocar paleta ou família tipográfica |
| Cards e botões quase iguais viram um componente com variantes | Alterar textos |
| Alturas fixas, cortes e quebras forçadas viram regras fluidas | Mudar o comportamento de um componente |
| Contraste, foco e alvos de toque insuficientes recebem o menor ajuste | |

Todo ajuste entra na lista de desvios da entrega: o que mudou, de quanto para quanto e por quê. Diferenças intencionais, como um título de destaque com tamanho único, são mantidas.

## O que você recebe

- Um site que segue a organização do starter: tokens no `@theme`, `Container`, classes de título e botão, componentes por domínio em `src/components/`, imagens otimizadas em `src/assets/`, ícones com `astro-icon` e fontes servidas pelo próprio site.
- Coleções do CMS que refletem o conteúdo que a equipe edita, com schema, painel e páginas em sincronia. Recursos que o site não usa, como blog ou formulário, saem por completo.
- Commits locais em Conventional Commits, um por fase, sem push.
- Um resumo com as verificações feitas, os desvios do design e seus motivos, as suposições, as pendências (domínio, repositório do CMS, telefone…) e o commit do starter usado.

A skill não inventa telefone, CNPJ, e-mail, endereço, domínio nem repositório. O que faltar fica pendente, inativo ou restrito ao preview, e o site não é apresentado como pronto para publicar enquanto depender disso.

## Scripts

Os scripts ficam em [`skills/build-astro/scripts`](skills/build-astro/scripts) e só precisam do Node. Eles fazem de forma determinística o que antes custava leitura e raciocínio do agente. Você também pode rodá-los à mão.

| Script | O que faz |
| --- | --- |
| [`new-site.mjs`](skills/build-astro/scripts/new-site.mjs) | Confere o destino (aceita `.git`, `.figma/` e pastas do agente) e o Node, clona o starter, registra o commit em `.build-astro/starter.json`, remove o histórico do starter, protege `.figma/` no `.gitignore`, inicia o Git, grava o `.env` e instala com o lockfile. |
| [`design-index.mjs`](skills/build-astro/scripts/design-index.mjs) | Lê uma exportação do Framelink ou do figspec (ZIP, pasta ou JSON) ou um JSON da API do Figma e gera um índice com frames, tokens por frequência, gradientes, valores próximos, componentes, estruturas repetidas e um esboço por frame, com textos completos e caminhos dos assets. |
| [`check-site.mjs`](skills/build-astro/scripts/check-site.mjs) | Procura placeholders e imagens do starter que não foram trocados, TODOs, `<img>` sem otimização, valores soltos que deveriam ser tokens, assets e ícones sem uso e restos de exemplo ou da origem local na saída do build. |

```bash
node skills/build-astro/scripts/new-site.mjs ./meu-site --site-url https://meusite.com.br
node skills/build-astro/scripts/design-index.mjs .figma/home.zip --out .figma/index
node skills/build-astro/scripts/check-site.mjs ./meu-site
```

## Auditoria Lighthouse

Depois da entrega, a skill oferece uma auditoria opcional. Se você aceitar, ela roda o Lighthouse pela linha de comando no build local, com o Chrome ou o Edge instalados, e resume as notas e os principais achados. Sem a CLI, usa o painel Lighthouse do navegador, se o agente controlar a interface, ou analisa um JSON que você exportar e anexar. [Como exportar um relatório Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/)

## Solução de problemas

| Situação | O que fazer |
| --- | --- |
| O agente não encontra a skill | Confira se a pasta inteira (`SKILL.md`, `scripts/`, `references/`) está no destino da [instalação](#instalação) e reinicie o agente. |
| O Figma não abre ou pede login | Faça login no navegador ou no Figma Desktop e avise a skill. Sem acesso, envie capturas dos frames, tokens e assets. |
| Não quero instalar o Framelink | Escolha **Negar a instalação**: a skill segue pela inspeção da interface ou pelas capturas que você enviar. |
| O agente não controla o computador | Exporte o ZIP do Framelink e indique o caminho. Para o Lighthouse, a CLI dispensa controle da interface. |
| `new-site.mjs` diz que o destino não está vazio | Só `.git`, `.figma/` e pastas do agente são aceitos. Mova os outros arquivos ou escolha outra pasta. |
| O clone do starter falha | Confira o acesso ao GitHub. A skill não recria o starter de memória. |
| `new-site.mjs` termina com código 4 | O clone está pronto, mas a instalação falhou ou o Node é mais antigo que o exigido. Atualize o Node e rode `npm ci` na pasta do site. |
| `npm run build` falha por `SITE_URL` | O `new-site.mjs` grava um `.env` com o domínio ou, sem ele, com a origem local só para verificar. Se o `.env` sumiu, recrie-o. Defina o domínio real antes de publicar. |
| Ainda aparecem dados de exemplo | Rode `node skills/build-astro/scripts/check-site.mjs <pasta-do-site>` e resolva o que ele listar. |

## Estrutura do repositório

```text
skills/build-astro/
├── SKILL.md                  # Roteiro de fases e regras gerais
├── agents/openai.yaml        # Nome e prompt padrão na interface do Codex
├── scripts/                  # new-site, design-index e check-site
└── references/
    ├── starter.md            # Intake, base, fundação, CMS e placeholders
    ├── design.md             # Fontes do design, fidelidade crítica, tokens e componentes
    ├── framelink.md          # Escolha, instalação, exportação e leitura do Framelink
    ├── figspec.md            # Pacotes figspec
    ├── astro-conventions.md  # APIs, mídia, ícones, fontes e dependências
    ├── quality-checklist.md  # Verificações antes da entrega
    ├── lighthouse-audit.md   # Auditoria opcional
    ├── existing-project.md   # Modos Alterar e Revisar
    ├── git.md                # Commits e limites
    ├── delegation.md         # Divisão do trabalho entre subagentes
    └── no-template.md        # Site sem o starter e versões de referência
evals/                        # Casos de referência e fixtures dos scripts
.github/assets/cover.svg      # Capa deste README
```

## Contribuições

Use as Issues para relatar problemas ou sugerir melhorias. Inclua o pedido enviado, o agente e o modelo, a stack e o comportamento observado.

Para enviar um pull request, faça um fork, altere o [`SKILL.md`](skills/build-astro/SKILL.md), a referência ou o script correspondente e rode os [evals](evals/README.md) antes e depois da mudança. Registre perguntas extras, leituras repetidas do design, builds duplicados, regressões, tempo e, quando o agente mostrar, tokens. Não inclua designs privados nos exemplos do repositório.

## Licença

[MIT](LICENSE)
