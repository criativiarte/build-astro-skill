# Astro Starter

O [Astro Starter](https://github.com/criativiarte/astro-starter) é a base de todo site novo e evolui fora da skill. O `README.md`, o `AGENTS.md`, o manifesto, o lockfile e o código da versão clonada são a fonte dos contratos. Esta referência só diz como a skill os usa. Se um nome citado aqui não existir na versão clonada, siga o starter.

## Intake

Envie uma mensagem só, logo no início, com os itens abaixo numa lista curta e numerada, para o usuário responder em texto livre. Mostre os valores que já souber e aceite respostas parciais. Não use popup de opções aqui: ele não comporta respostas livres.

| Item | Usado em |
| --- | --- |
| Link do Figma ou pacote exportado | Fase de design |
| Sem pacote: consultar por Framelink (recomendado), Figma MCP ou só inspeção | [Framelink](framelink.md#escolher-o-fluxo); evita outra pergunta depois |
| Nome do site e descrição curta | `SITE_TITLE`, `SITE_DESCRIPTION`, `package.json`, `wrangler.jsonc`, painel do CMS |
| Domínio público | `SITE_URL` |
| Repositório e branch do CMS | `public/admin/config.yml` |
| Blog: manter, adaptar ou remover | Coleção Posts, Tags e Autores |
| Formulário de contato: sim ou não; e-mails de envio e destino | Formulário, `wrangler.jsonc` |
| WhatsApp: número com DDI e DDD | Singleton WhatsApp |
| Conteúdo que a equipe vai editar no painel | Coleções e singletons |

Aguarde uma resposta e siga com ela, sem segunda rodada. O que continuar sem resposta fica pendente ou segue o padrão abaixo, e entra na entrega. Isso atende ao `AGENTS.md` do starter, que pede para perguntar em vez de inventar.

| Sem resposta | Padrão |
| --- | --- |
| Domínio | `.env` com a origem local, só para verificar (o `new-site.mjs` já grava) |
| Repositório e branch | Conexão do CMS pendente; mantenha os placeholders do `config.yml` e liste-os |
| Blog | Mantenha só se o design tiver frames de posts; senão, remova |
| Formulário | Mantenha só se o design tiver formulário; e-mails pendentes |
| WhatsApp | Singleton desativado (`enabled: false`) |
| Conteúdo editável | Inventário da fase 7, pelo design |
| Fonte do design | Pergunte só quando chegar à fase 3, conforme o [Framelink](framelink.md#escolher-o-fluxo) |

## Base

- Use uma pasta vazia e dedicada, fora dos globs de outros apps do workspace. O script tolera só um `.git` (repositório já criado para o site) e pastas do agente e do design (`.figma`, `.lighthouse`, `.claude`, `.agents`, `.codex`, `.cursor`, `.vscode`) e para com código 2 diante de qualquer outro arquivo: nesse caso, não escreva no caminho e peça outro.
- Rode `node scripts/new-site.mjs <destino>`, com `--site-url <url>` se o domínio estiver confirmado. O script confere o Node pedido pelo starter, clona a branch padrão com `--depth 1`, registra o commit, remove o `.git` do starter, acrescenta `.figma/`, `.lighthouse/` e `.build-astro/` ao `.gitignore`, inicializa o Git quando o destino não estiver num repositório, grava o `.env` e instala com `npm ci`. O JSON de saída traz o `starterCommit`; o mesmo dado e as impressões dos arquivos a trocar ficam em `.build-astro/starter.json`, lido pelo `check-site.mjs`.
- Códigos de saída: 2 destino ocupado, 3 clone falhou, 4 instalação falhou ou Node incompatível (o clone fica pronto; resolva e rode `npm ci`). Se o clone falhar, informe o erro e pare. Não recrie o starter de memória nem use outro template. Site sem template só sob pedido explícito: siga [Sem template](no-template.md).
- Sem `--site-url`, o `.env` recebe `SITE_URL=http://localhost:4321`, porque o starter não roda `check` nem `build` sem a variável. Serve só para verificar: não publique esse build.
- Leia o `README.md` e o `AGENTS.md` do clone antes de editar. Preserve o gerenciador, o lockfile, os scripts, o Node exigido, o adapter e o modo de renderização.
- Não faça commit do clone bruto. O primeiro commit fecha a fase de sistema (fase 4), com tokens aplicados e `check` e `build` passando.

## Adaptar a fundação

- **Visual:** cores, fontes e larguras ficam no `@theme` de `src/styles/global.css`. Ajuste os valores existentes (`--color-*`, `--container-site`, `--container-reading`, raios, sombras) ao design e acrescente tokens só para papéis novos. Atualize `.heading-1..3` e `.button-*` para os estilos do Figma em vez de criar classes paralelas.
- **Largura:** o `Container` aplica `.site-container` e a medida padrão é a do starter clonado, em `src/styles/global.css`. Mantenha-a, salvo quando o grid do Figma ou o desenvolvedor definir outra: ajuste então `--container-site` à largura útil e a proporção lateral à margem do mobile, e recalcule os `sizes` das imagens que dependem do container, como em `PostItem` e `PostContent`. Use `max-w-reading` para texto corrido. Não embuta larguras em componentes de conteúdo.
- **Header fixo:** o header do starter acompanha a rolagem, e o `scroll-pt-*` do `html` em `global.css` compensa a altura dele nos links para seções. Se a altura mudar, ajuste os dois juntos. Se o design não usar header fixo, remova os dois.
- **Fontes:** troque a família e os pesos na configuração de fontes do Astro, no `<Font />` do `Layout` e no `@theme inline`, juntos. Carregue só os pesos usados.
- **Páginas de exemplo:** a home é refeita. A 404 fica, no novo visual. Posts e obrigado são refeitos ou saem junto com o blog e com o formulário, conforme o README.
- **Recursos opcionais:** o formulário de contato sai por completo quando não for usado, pela lista de remoção do README. Os singletons WhatsApp e Política de Privacidade e a coleção Scripts fazem parte da base e ficam.

## Conteúdo e CMS

- **Inventário:** percorra os frames e liste o conteúdo que alguém precisa atualizar sem mexer no código. Para cada item, anote quem edita, as operações (criar, editar, ordenar, despublicar) e onde aparece. Cards repetidos não provam edição: compartilhe o componente, mas mantenha em Astro o conteúdo fixo.
- **Fonte única:** o mesmo dado em lugares diferentes (contato no rodapé e no CTA, projeto na home e no detalhe) vem de uma única fonte.
- **Formato mais simples:** singleton JSON para dado único; coleção de arquivo único em JSON para lista pequena (horários, depoimentos); coleção de pasta, uma entrada por arquivo, para itens com corpo ou página própria (projetos, serviços, eventos). Relações só quando os itens forem compartilhados e gerenciados à parte.
- **Sincronia:** cada coleção tem as partes listadas na tabela "Adapte as coleções do CMS" do README do starter (painel, schema, conteúdo, páginas, mídia, navegação, documentação). Crie, altere ou remova todas juntas, no mesmo commit.
- **Padrões do starter:** loaders `glob()` ou `file()`, schema em `astro/zod`, `image()` nos campos de imagem (o CMS grava `@/assets/...`), `reference()` para relações, rotas com `getStaticPaths()`, regras de ordenação e filtro em utilitários tipados. Mantenha IDs estáveis quando o título mudar.
- **Sem blog:** remova juntas todas as partes de Posts, Tags e Autores listadas no README, conferindo consumidores. Preserve os singletons lidos pelo `Layout`.

## Placeholders e publicação

- Substitua os itens da tabela "Substitua os placeholders" do README pelos dados confirmados e reescreva o README para o projeto. Troque ou remova a capa `.github/assets/cover.svg`, o `favicon.png`, o `og-image.png` e o `post-placeholder.png`. Rode `node scripts/check-site.mjs` para achar o que sobrou, inclusive arquivos ainda idênticos ao clone.
- Remova as entradas demonstrativas de `scripts.json`, `authors.json`, `tags.json` e posts, com as imagens em `src/assets/images/posts/`. O post de exemplo é um guia de publicação pelo painel: não o deixe publicado no site do cliente.
- Habilite um rastreador só quando ele fizer parte do pedido. O banner de cookies só aparece com a política publicada e algum script aguardando o aceite; sem isso, a ausência dele é o esperado. Quando aparecer, verifique aceite, recusa e revogação.
- `/admin/` no build não prova que o CMS publica: a conexão depende do repositório e da branch confirmados.
- Publique só quando pedirem deploy e informarem o destino, seguindo a seção Deploy do README.
