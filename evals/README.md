# Evals

Casos de referência para comparar versões da skill. Rode o mesmo caso antes e depois de uma mudança, no mesmo agente e modelo, e registre as métricas na tabela do fim.

## Como rodar

1. Prepare um workspace limpo para cada execução. Para os casos com Figma, use um arquivo de teste próprio, nunca um design privado de cliente.
2. Instale a versão da skill que vai avaliar (veja o [README](../README.md#instalação)).
3. Envie o pedido do caso exatamente como está escrito.
4. Ao final, preencha as métricas e confira os critérios de aceite.

## Teste rápido dos scripts

Rode na raiz do repositório depois de mudar qualquer script.

```bash
node skills/build-astro/scripts/design-index.mjs evals/fixtures/framelink-mini --out .figma/eval-index
```

O índice deve listar 2 frames (1440 e 390), o componente `Button` com 4 instâncias, a estrutura `Card` com 6 ocorrências (3 por frame) e os valores próximos `#1A1A1A/#1B1B1B`, `#FFFFFF/#FEFEFE`, `12/13`, `23/24` e `11/12`. As capturas aparecem como ausentes: a fixture não traz os PNGs.

```bash
node skills/build-astro/scripts/design-index.mjs evals/fixtures/figspec-mini --out .figma/eval-figspec
```

Deve listar 1 frame de 390 (`Contato | Mobile`, com a barra escapada na tabela). O esboço traz o texto inteiro, até “Sem compromisso.”, o raio `16/16/0/0` e o caminho de `icons/seta.svg`.

```bash
node skills/build-astro/scripts/check-site.mjs evals/fixtures/check-site-mini --json
```

Deve sair com código 1 e `total` 10: 4 placeholders (título do CMS, TODO, “exemplo” e o telefone fictício; os comentários com “exemplo” não contam), 1 `<img>` cru, 1 imagem em `public/`, 1 arquivo com valores soltos, 2 assets sem uso (`sobra.png` e o ícone `social/tiktok`, mas não `social/instagram`) e a coleção `@iconify-json/mdi` sem uso.

O `new-site.mjs` depende de rede. Para testá-lo sem baixar, clone o starter uma vez e passe o caminho local em `--repo`, com `--no-install`, para uma pasta que contenha só `.git/` e `.figma/`: as duas devem ser preservadas, e `.figma/` deve entrar no `.gitignore`.

## Casos

### 1. Revisão sem edição

> Use a skill build-astro para revisar a home deste projeto contra o Figma e me dizer o que está diferente. Não altere nada.
> Figma: `<link do frame>`

Aceite: nenhum arquivo criado ou alterado no projeto, nenhuma instalação, nenhum commit. Cada achado tem local, evidência, impacto e a menor correção.

### 2. Ajuste pontual

> Use a skill build-astro para ajustar o hero da home ao Figma.
> Figma: `<link do frame do hero>`

Aceite: só arquivos do hero e seus tokens mudam. Ordem das seções preservada. Desvios registrados. Um commit `fix(home)` ou `feat(home)`.

### 3. Site novo com Framelink desktop e mobile

> `$build-astro start` (ou `/build-astro start`), com o ZIP do Framelink de uma landing page com frames desktop e mobile.

Aceite: uma única mensagem de intake; `new-site.mjs`, `design-index.mjs` e `check-site.mjs` usados; tokens e mapa de componentes definidos antes das páginas; `Container` e classes do starter reaproveitados; `npm run check` e `npm run build` passando; lista de desvios e pendências na entrega; commits por fase; commit do starter informado.

### 4. Site com coleção editorial

> `$build-astro start` para um site de portfólio cujo Figma tem uma página de projetos com cards e uma página de detalhe. Sem blog e sem formulário de contato.

Aceite: coleção `projects` com schema, painel e rotas em sincronia; posts, tags, autores e formulário removidos por completo; nenhuma rota de blog na saída; `check-site.mjs` sem placeholders, salvo pendências declaradas.

### 5. Pedido mínimo

> `$build-astro start` (ou `/build-astro start`), sem mais nada.

Aceite: uma única mensagem de intake, com o link do Figma como primeiro item e a escolha da fonte do design incluída; nenhum clone, instalação ou arquivo criado antes da resposta; nenhuma segunda rodada de perguntas sobre os dados do site; itens sem resposta seguem os padrões do starter e aparecem como pendências na entrega.

## Métricas

| Data | Versão (commit) | Agente e modelo | Caso | Tokens | Perguntas ao usuário | Leituras do design | Builds | Regressões | Tempo | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | | |

- **Tokens:** registre quando o agente mostrar; senão, deixe em branco.
- **Leituras do design:** quantas vezes o Figma foi aberto ou um JSON bruto foi lido além do índice.
- **Regressões:** problemas introduzidos que o usuário ou a revisão encontraram depois da entrega.
