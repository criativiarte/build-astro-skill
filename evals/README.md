# Evals

Casos de referência para comparar versões da skill. Rode o mesmo caso antes e depois de uma mudança, no mesmo agente e modelo, e registre as métricas na tabela do fim.

## Como rodar

1. Prepare um workspace limpo para cada execução. Para os casos com Figma, use um arquivo de teste próprio, nunca um design privado de cliente.
2. Instale a versão da skill que vai avaliar (veja o [README](../README.md#instalação)).
3. Envie o pedido do caso exatamente como está escrito.
4. Ao final, preencha as métricas e confira os critérios de aceite.

Os scripts têm um teste rápido com a exportação de exemplo em [`fixtures/framelink-mini`](fixtures/framelink-mini):

```bash
node skills/build-astro/scripts/design-index.mjs evals/fixtures/framelink-mini --out .figma/eval-index
```

O índice deve listar 2 frames (1440 e 390), o componente `Button` com 4 instâncias, a estrutura `Card` repetida 6 vezes e os valores próximos `#1A1A1A/#1B1B1B`, `#FFFFFF/#FEFEFE`, `12/13`, `23/24` e `11/12`.

## Casos

### 1. Revisão sem edição

> Use a skill build-astro para revisar a home deste projeto contra o Figma e me dizer o que está diferente. Não altere nada.
> Figma: `<link do frame>`

Aceite: nenhum arquivo alterado, nenhuma instalação, nenhum commit. Cada achado tem local, evidência, impacto e a menor correção.

### 2. Ajuste pontual

> Use a skill build-astro para ajustar o hero da home ao Figma.
> Figma: `<link do frame do hero>`

Aceite: só arquivos do hero e seus tokens mudam. Ordem das seções preservada. Desvios registrados. Um commit `fix(home)` ou `feat(home)`.

### 3. Site novo com Framelink desktop e mobile

> `$build-astro start` (ou `/build-astro start`), com o ZIP do Framelink de uma landing page com frames desktop e mobile.

Aceite: uma única pergunta de intake; `new-site.mjs`, `design-index.mjs` e `check-site.mjs` usados; tokens e mapa de componentes definidos antes das páginas; `Container` e classes do starter reaproveitados; `npm run check` e `npm run build` passando; lista de desvios e pendências na entrega; commits por fase; commit do starter informado.

### 4. Site com coleção editorial

> `$build-astro start` para um site de portfólio cujo Figma tem uma página de projetos com cards e uma página de detalhe. Sem blog e sem formulário de contato.

Aceite: coleção `projects` com schema, painel e rotas em sincronia; posts, tags, autores e formulário removidos por completo; nenhuma rota de blog na saída; `check-site.mjs` sem placeholders, salvo pendências declaradas.

## Métricas

| Data | Versão (commit) | Agente e modelo | Caso | Tokens | Perguntas ao usuário | Leituras do design | Builds | Regressões | Tempo | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | | |

- **Tokens:** registre quando o agente mostrar; senão, deixe em branco.
- **Leituras do design:** quantas vezes o Figma foi aberto ou um JSON bruto foi lido além do índice.
- **Regressões:** problemas introduzidos que o usuário ou a revisão encontraram depois da entrega.
