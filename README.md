# Build Astro

Skill para agentes de programação implementarem designs do Figma em Astro. Use em sites novos ou para adaptar a interface de um projeto existente, reaproveitando seus componentes, rotas e integrações.

## Instalação

A skill segue o formato aberto de Agent Skills (`SKILL.md` + `references/`) e funciona em agentes compatíveis, como Codex, Claude Code, Cursor, GitHub Copilot, Gemini CLI e OpenCode. Você precisa de um agente com suporte a skills, terminal e Git, acesso ao projeto de destino e permissão para consultar o design.

Para agilizar a coleta, você pode instalar o [Framelink Exporter](https://github.com/MiHarsh/Figma-local-MCP#2-install-the-figma-plugin) no Figma. Só o plugin é necessário; não é preciso instalar o servidor MCP. Se o plugin não estiver disponível, a skill usa a interface do Figma pelo controle de computador ou navegador do agente. Sem esse recurso, ela pede exportações ou capturas.

A forma mais simples de instalar em qualquer agente é a CLI [`skills`](https://github.com/vercel-labs/skills), que detecta os agentes instalados e copia a skill para a pasta certa:

```bash
npx skills add g4brielosoares/build-astro-sites
```

Use `-g` para instalar para todos os seus projetos e `-a <agente>` para escolher um agente específico.

Para instalar manualmente, copie a pasta [`skills/build-astro`](skills/build-astro) inteira para a pasta de skills do seu agente:

| Agente | Somente um projeto | Todos os projetos |
| --- | --- | --- |
| Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode e outros que leem `.agents` | `.agents/skills/build-astro/` | `~/.agents/skills/build-astro/` |
| Claude Code | `.claude/skills/build-astro/` | `~/.claude/skills/build-astro/` |

Os caminhos variam entre agentes e versões; se a skill não aparecer, confira a documentação do seu agente. No Codex, você também pode usar `$skill-installer` com a URL da pasta. O arquivo `agents/openai.yaml` só define nome e prompt padrão na interface do Codex; os outros agentes o ignoram.

## Uso

Para iniciar um site, abra o workspace no agente e chame a skill com `start`:

| Agente | Comando |
| --- | --- |
| Codex | `$build-astro start` |
| Claude Code | `/build-astro start` |
| Outros | `Use a skill build-astro para começar um site novo` |

Se não houver referência de design, o agente pede o link do Figma. Com o link, recomenda Framelink no Figma Desktop e pergunta como você quer seguir, quando a preferência ainda não estiver definida. Se faltar algum pré-requisito, você pode instalar por conta própria, pedir que o agente instale o necessário ou negar a instalação. Se negar, o agente segue pela interface do Figma sem pedir outra confirmação. A escolha aparece num controle interativo quando o agente oferece um; caso contrário, no chat.

Você também pode fornecer um ZIP ou pasta do Framelink ou figspec. Com um pacote suficiente, a skill usa o JSON e as capturas sem reabrir o Figma. Se não houver um destino indicado, o site novo fica em uma pasta dedicada no workspace.

Se a integração oficial do Figma MCP estiver disponível, você também pode escolhê-la. Ela é opcional e pode consumir a cota de leitura do Figma.

Para adaptar uma página ou seção em um projeto existente, indique diretamente o escopo:

```text
Use a skill build-astro para implementar a página inicial em Astro.
Figma: <link do frame com node-id>
Destino: neste projeto
```

Se quiser apenas uma revisão, diga o que deve ser comparado e peça os achados sem alterações.

Para um site novo, a skill clona a versão mais recente do [Astro Starter](https://github.com/criativiarte/astro-starter), com Sveltia CMS, SEO e deploy no Cloudflare Workers. O starter não vem embutido na skill: cada site novo parte do estado atual da branch padrão, então a criação precisa de acesso ao GitHub. Posts e tags são exemplos que podem ser substituídos por coleções adequadas ao site, como projetos, serviços ou eventos.

A identidade do site e a URL pública são placeholders no starter. A skill preenche os dados que puder confirmar; se o domínio ainda não existir, pode verificar o site com uma origem local, sem tratá-lo como pronto para publicação. A conexão Git do CMS requer um repositório editorial confirmado.

## O que esperar

- Sites criados com o template seguem a mesma organização de páginas, layouts, componentes, assets, estilos e coleções. As versões do lockfile, os contratos do CMS, o deploy e os comandos de validação vêm do README e do AGENTS.md da versão clonada. [Convenções do template](skills/build-astro/references/astro-cms-template.md)
- Em um site novo, as coleções refletem o conteúdo que a equipe precisa editar no painel. Layout e elementos fixos continuam em Astro. Um site sem blog fica sem posts de exemplo e sem suas rotas.
- Em projetos existentes, o design é adaptado à arquitetura atual, incluindo CMS, busca, rotas, componentes, versões e modo de renderização. Migrações entram no escopo quando solicitadas.
- O agente trabalha sem subagentes por padrão. Delega quando há frentes substanciais em paralelo ou quando uma revisão independente pode detectar uma regressão relevante. O agente principal integra e verifica o resultado. Em agentes sem subagentes, todo o trabalho fica com a sessão principal.
- A entrega inclui as verificações realizadas e as limitações encontradas. Se o Figma estiver inacessível, você pode fornecer capturas de frames, tokens e assets para viabilizar a implementação.

### Auditoria Lighthouse

Depois da implementação e das verificações do projeto, o agente oferece uma auditoria opcional. Ao aceitar, ele abre o preview em uma janela privada pelo controle de computador ou navegador. Prioriza o navegador indicado ou habitual, usa o padrão do sistema se a preferência for desconhecida e escolhe outro já instalado se faltar suporte a Lighthouse. O relatório JSON é salvo localmente para análise. Se o agente não tiver esse recurso ou a interface estiver indisponível, você pode exportar o JSON de um navegador compatível e anexá-lo. [Como exportar um relatório Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/)

## Contribuições

Use as Issues para relatar problemas ou sugerir melhorias. Inclua um exemplo de pedido, a stack usada e o comportamento observado. Para enviar um pull request, faça um fork, altere a [skill](skills/build-astro/SKILL.md) ou a referência correspondente e descreva como verificou a mudança.

Para avaliar mudanças de fluxo ou delegação, compare a mesma tarefa antes e depois. Bons casos são uma revisão sem edição, uma mudança visual pontual, um pacote Framelink desktop/mobile e um site com coleção editorial. Registre perguntas extras, leituras repetidas do design, builds duplicados, regressões e tempo. Compare tokens quando a sessão expuser essa métrica. Não inclua designs privados nos exemplos do repositório.

## Licença

[MIT](LICENSE)
