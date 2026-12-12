# Astro Starter

O [Astro Starter](https://github.com/criativiarte/astro-starter) é a base de todo site novo e evolui fora da skill. O `README.md`, o `AGENTS.md`, o manifesto, o lockfile e o código da versão clonada são a fonte dos contratos. Esta referência só diz como a skill os usa. Se um nome citado aqui não existir na versão clonada, siga o starter.

## Intake

Faça uma pergunta só, logo no início, com os itens abaixo. Mostre os valores que já souber e aceite respostas parciais. Use a pergunta interativa quando houver, senão o chat.

| Item | Usado em |
| --- | --- |
| Link do Figma ou pacote exportado | Fase de design |
| Nome do site e descrição curta | `SITE_TITLE`, `SITE_DESCRIPTION`, `package.json`, `wrangler.jsonc`, painel do CMS |
| Domínio público | `SITE_URL` |
| Repositório e branch do CMS | `public/admin/config.yml` |
| Blog: manter, adaptar ou remover | Coleção Posts, Tags e Autores |
| Formulário de contato: sim ou não; e-mails de envio e destino | Formulário, `wrangler.jsonc` |
| WhatsApp: número com DDI e DDD | Singleton WhatsApp |
| Conteúdo que a equipe vai editar no painel | Coleções e singletons |

Não espere todas as respostas para começar a base e o design. O que continuar sem resposta fica pendente: sem domínio, use a origem local só para verificar; sem repositório, deixe a conexão do CMS pendente; sem telefone, mantenha o WhatsApp desativado. Liste as pendências na entrega. Isso atende ao `AGENTS.md` do starter, que pede para perguntar em vez de inventar.

## Base

- Use um destino vazio e dedicado, inclusive sem arquivos ocultos, fora dos globs de outros apps do workspace. Se o caminho pedido estiver ocupado, não escreva nele e peça outro.
- Rode `node scripts/new-site.mjs <destino>`, com `--site-url <url>` se o domínio estiver confirmado. O script clona a branch padrão com `--depth 1`, registra o commit, remove o `.git` do starter, inicializa o Git quando o destino não estiver num repositório e instala com `npm ci`. Guarde o `starterCommit` do JSON de saída para a entrega.
- Se o clone falhar, informe o erro e pare. Não recrie o starter de memória nem use outro template. Site sem template só sob pedido explícito: siga [Sem template](no-template.md).
- Sem domínio, crie um `.env` com `SITE_URL=http://localhost:4321` (ou a porta real) só para `check`, `build` e preview. O `.env` não é versionado. Não publique esse build.
- Leia o `README.md` e o `AGENTS.md` do clone antes de editar. Preserve o gerenciador, o lockfile, os scripts, o Node exigido, o adapter e o modo de renderização.
- Não faça commit do clone bruto. O primeiro commit vem depois da fase de sistema, com tokens e estrutura verificados.

## Adaptar a fundação

- **Visual:** cores, fontes e larguras ficam no `@theme` de `src/styles/global.css`. Ajuste os valores existentes (`--color-*`, `--container-site`, `--container-reading`, raios, sombras) ao design e acrescente tokens só para papéis novos. Atualize `.heading-1..3` e `.button-*` para os estilos do Figma em vez de criar classes paralelas.
- **Largura:** o `Container` aplica `.site-container` (`mx-auto w-9/10 max-w-site`). Ajuste `--container-site` à largura útil do grid do Figma e a proporção lateral à margem do mobile. Use `max-w-reading` para texto corrido. Não embuta larguras em componentes de conteúdo.
- **Fontes:** troque a família e os pesos na configuração de fontes do Astro, no `<Font />` do `Layout` e no `@theme inline`, juntos. Carregue só os pesos usados.
- **Páginas de exemplo:** home, posts, 404 e obrigado são exemplos. Refaça-os no novo visual ou remova-os com seus recursos, conforme o README.
- **Recursos opcionais:** o formulário de contato sai por completo quando não for usado, pela lista de remoção do README. Os singletons WhatsApp e Política de Privacidade e a coleção Scripts fazem parte da base e ficam.

## Conteúdo e CMS

- **Inventário:** percorra os frames e liste o conteúdo que alguém precisa atualizar sem mexer no código. Para cada item, anote quem edita, as operações (criar, editar, ordenar, despublicar) e onde aparece. Cards repetidos não provam edição: compartilhe o componente, mas mantenha em Astro o conteúdo fixo.
- **Fonte única:** o mesmo dado em lugares diferentes (contato no rodapé e no CTA, projeto na home e no detalhe) vem de uma única fonte.
- **Formato mais simples:** singleton JSON para dado único; coleção de arquivo único em JSON para lista pequena (horários, depoimentos); coleção de pasta, uma entrada por arquivo, para itens com corpo ou página própria (projetos, serviços, eventos). Relações só quando os itens forem compartilhados e gerenciados à parte.
- **Sincronia:** cada coleção tem as partes listadas na tabela "Adapte as coleções do CMS" do README do starter (painel, schema, conteúdo, páginas, mídia, navegação, documentação). Crie, altere ou remova todas juntas, no mesmo commit.
- **Padrões do starter:** loaders `glob()` ou `file()`, schema em `astro/zod`, `image()` nos campos de imagem (o CMS grava `@/assets/...`), `reference()` para relações, rotas com `getStaticPaths()`, regras de ordenação e filtro em utilitários tipados. Mantenha IDs estáveis quando o título mudar.
- **Sem blog:** remova juntas todas as partes de Posts, Tags e Autores listadas no README, conferindo consumidores. Preserve os singletons lidos pelo `Layout`.

## Placeholders e publicação

- Substitua os itens da tabela "Substitua os placeholders" do README pelos dados confirmados e reescreva o README para o projeto. Troque ou remova a capa `.github/assets/cover.svg`. Rode `node scripts/check-site.mjs` para achar o que sobrou.
- Remova as entradas demonstrativas de `scripts.json`, `authors.json` e posts. Habilite um rastreador só quando ele fizer parte do pedido e verifique aceite, recusa e revogação do consentimento.
- `/admin/` no build não prova que o CMS publica: a conexão depende do repositório e da branch confirmados.
- Publique só quando pedirem deploy e informarem o destino, seguindo a seção Deploy do README.
