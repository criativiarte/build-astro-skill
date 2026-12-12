# Build Astro

Skill para o Codex implementar designs do Figma em Astro. Use em sites novos ou para adaptar a interface de um projeto existente, reaproveitando seus componentes, rotas e integrações.

## Instalação

Você precisa do Codex com suporte a skills, de acesso ao projeto de destino e de permissão para consultar o design. Para agilizar a coleta, você pode instalar o [Framelink Exporter](https://github.com/MiHarsh/Figma-local-MCP#2-install-the-figma-plugin) no Figma. Só o plugin é necessário; não é preciso instalar o servidor MCP. Se o plugin não estiver disponível, a skill usa a interface do Figma via Computer Use.

Abra a [pasta da skill](skills/build-astro) no GitHub, copie a URL da pasta e use-a no Codex:

```text
Use $skill-installer para instalar esta skill:
<URL da pasta skills/build-astro no GitHub>
```

Para instalar manualmente, copie a pasta inteira, com `SKILL.md`, `agents/` e `references/`, para um destes destinos:

| Escopo | Destino |
| --- | --- |
| Todos os seus projetos | `~/.agents/skills/build-astro/` |
| Somente um projeto | `.agents/skills/build-astro/` na raiz do projeto |

## Uso

Para iniciar um site, abra o workspace no Codex e envie:

```text
$build-astro start
```

Se não houver referência de design, o Codex pede o link do Figma. Com o link, recomenda Framelink no Figma Desktop e pergunta como você quer seguir, quando a preferência ainda não estiver definida. Se faltar algum pré-requisito, você pode instalar por conta própria, pedir que o Codex instale o necessário ou negar a instalação. Se negar, o Codex segue pela interface do Figma sem pedir outra confirmação. A escolha aparece num controle interativo quando disponível.

Você também pode fornecer um ZIP ou pasta do Framelink ou figspec. Com um pacote suficiente, a skill usa o JSON e as capturas sem reabrir o Figma. Se não houver um destino indicado, o site novo fica em uma pasta dedicada no workspace.

Se a integração oficial do Figma MCP estiver disponível, você também pode escolhê-la. Ela é opcional e pode consumir a cota de leitura do Figma.

Para adaptar uma página ou seção em um projeto existente, indique diretamente o escopo:

```text
Use $build-astro para implementar a página inicial em Astro.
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
- O Codex trabalha sem subagentes por padrão. Delega quando há frentes substanciais em paralelo ou quando uma revisão independente pode detectar uma regressão relevante. O agente principal integra e verifica o resultado.
- A entrega inclui as verificações realizadas e as limitações encontradas. Se o Figma estiver inacessível, você pode fornecer capturas de frames, tokens e assets para viabilizar a implementação.

### Auditoria Lighthouse

Depois da implementação e das verificações do projeto, o Codex oferece uma auditoria opcional. Ao aceitar, ele abre o preview em uma janela privada via Computer Use. Prioriza o navegador indicado ou habitual, usa o padrão do sistema se a preferência for desconhecida e escolhe outro já instalado se faltar suporte a Lighthouse. O relatório JSON é salvo localmente para análise. Se a interface estiver indisponível, você pode exportar o JSON de um navegador compatível e anexá-lo. [Como exportar um relatório Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/)

## Contribuições

Use as Issues para relatar problemas ou sugerir melhorias. Inclua um exemplo de pedido, a stack usada e o comportamento observado. Para enviar um pull request, faça um fork, altere a [skill](skills/build-astro/SKILL.md) ou a referência correspondente e descreva como verificou a mudança.

Para avaliar mudanças de fluxo ou delegação, compare a mesma tarefa antes e depois. Bons casos são uma revisão sem edição, uma mudança visual pontual, um pacote Framelink desktop/mobile e um site com coleção editorial. Registre perguntas extras, leituras repetidas do design, builds duplicados, regressões e tempo. Compare tokens quando a sessão expuser essa métrica. Não inclua designs privados nos exemplos do repositório.

## Licença

[MIT](LICENSE)
