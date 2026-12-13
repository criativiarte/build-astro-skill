# Design

## Obter o design

Use a primeira fonte disponível que cubra o escopo. Não edite o arquivo do Figma nem mude o compartilhamento.

| Ordem | Fonte | Como usar |
| --- | --- | --- |
| 1 | Pacote já fornecido ou em `.figma/` | [Framelink](framelink.md#ler-o-pacote) ou [figspec](figspec.md). Não reabra o Figma nem peça o link. |
| 2 | Link + Framelink Exporter | [Escolher e exportar](framelink.md#escolher-o-fluxo). Melhor custo: medidas e assets de vários frames de uma vez. |
| 3 | Link + Figma MCP, se o usuário escolher e a integração existir | Modo leitura, só os frames do escopo. Siga as instruções e skills das ferramentas (por exemplo `figma-design-to-code` antes de `get_design_context`). Se faltar cota ou acesso, pare as chamadas e siga pela fonte 4. Não instale nem configure MCP. |
| 4 | Link + inspeção pela interface | No modo Design, leia propriedades, capture frames e exporte assets individuais permitidos. Não exija Dev Mode, token ou REST API. |
| 5 | Capturas, tokens e assets enviados pelo usuário | Quando não houver acesso ao Figma. Peça só o que faltar. |

Para links de frame, comece pelo `node-id`. Para links de arquivo, liste os frames por rota, viewport e estado. Uma tela de login ou um preview incompleto não é o design. Em revisão somente leitura, não ofereça instalações.

## Ler a exportação

- Rode `node scripts/design-index.mjs <zip|pasta|json> --out .figma/index`. O `index.md` traz frames e larguras, tokens por frequência (inclusive gradientes), valores próximos, componentes do Figma, estruturas repetidas e assets. Um ZIP é extraído ao lado dele; se a pasta extraída for mais antiga que o ZIP, o script para: apague-a ou exporte com outro nome. Os esboços em `frames/` trazem, por camada, hierarquia, posição, Auto Layout, cores, bordas, raios, o texto completo (⏎ marca quebra de linha) e o caminho do SVG ou da imagem exportada.
- Leia o índice uma vez e, por rota, só o esboço do frame em uso. Copie textos e caminhos dele. Quando um ramo indicar camadas abaixo do limite de profundidade e você precisar das medidas, gere de novo com `--depth` maior (o padrão é 5). Volte ao JSON bruto apenas para o que o esboço não traz, pelo ID.
- Use a captura do frame (`*.assets/node_*.png`) para conferir o visual. Ela tem a escala indicada no esboço: compare na largura lógica do frame, não na largura do PNG. Se o esboço disser que a captura falta, capture o frame ou peça só ela.

## Medir e inferir

- Confira nos frames as larguras, margens, espaçamentos recorrentes, colunas, tamanhos e entrelinhas. Meça um exemplo de cada padrão, não cada camada repetida.
- Só com imagem, calibre pela largura conhecida do frame (um frame de 1440 exibido com 720 px tem escala 0,5). Sem âncora confiável, estime proporções e ritmo em vez de inventar medidas exatas, e marque como estimativa.
- Compare desktop e mobile para separar o que é fixo do que é fluido e derivar os breakpoints. Use as larguras do índice como viewports de verificação.

## Fidelidade crítica

Preserve a direção de arte: hierarquia, composição, paleta, tipografia, textos e caixa do texto. Dentro disso, corrija o que um designer atento corrigiria na passagem para o código.

**Ajuste sem perguntar**, quando a diferença não parecer intencional:

- Valores próximos viram um token: em espaçamento e raio, diferença de 1 px, ou de 2 px quando for até 10% do valor (23/24/25 sim, 4/6/8 não: é uma escala); em fonte, 1 px; cores quase iguais. O índice lista os candidatos com essa mesma regra. Escolha o valor mais usado ou o que cai na escala.
- Alinhamento: elementos que quase se alinham passam a alinhar à mesma coluna ou linha de base. Margens laterais e ritmo vertical entre seções ficam consistentes.
- Reutilização: elementos quase iguais (cards, botões, títulos de seção) viram um componente com variantes. Diferenças reais viram props, não cópias.
- Proporção e responsividade: recortes de imagem, alturas fixas que cortam texto e quebras forçadas viram regras fluidas. Telas intermediárias ganham comportamento coerente com desktop e mobile.
- Acessibilidade: contraste insuficiente, alvos de toque pequenos e foco invisível recebem o menor ajuste que resolve.

**Pergunte antes** de mudar ordem ou hierarquia de seções, paleta, família tipográfica, textos ou o comportamento de um componente.

**Registre sempre** cada ajuste na lista de desvios da entrega: o que mudou, de quanto para quanto e por quê (por exemplo: “espaçamento dos cards 23/24/25 → 24, valores próximos sem intenção aparente”). Não normalize diferenças intencionais, como um título de destaque com tamanho único.

## Tokens e mapa de componentes

Faça isto na fase de sistema, antes de qualquer página:

1. **Tokens:** a partir do índice, defina cores por papel (fundo, superfície, texto, texto secundário, borda, ação, destaque), a escala tipográfica (cada estilo recorrente vira `heading-*`, texto base ou classe utilitária), espaçamentos, raios e sombras. Mapeie para os tokens do `@theme` do starter, ajustando valores antes de criar nomes novos. Valor usado uma vez só pode ficar local.
2. **Mapa de componentes:** liste componentes e variantes a partir dos componentes do Figma e das estruturas repetidas do índice. Para cada um: nome, pasta (`src/components/<domínio>/`), props e variantes, slots, onde aparece e o componente do starter reaproveitado. Inclua só o que repete ou tem responsabilidade própria. Seções únicas ficam na página.
3. Guarde o mapa e a lista de desvios no contexto da tarefa ou em `.figma/`, que não é versionado. Não crie arquivos de documentação no projeto só para isso.

## Traduzir para Astro

- Componha com fluxo, grid e flexbox a partir do Auto Layout. Não converta coordenadas absolutas em `position: absolute`, salvo sobreposição real do design.
- Preserve maiúsculas e capitalização do Figma. Quando forem tratamento visual, use `text-transform` sem reescrever o conteúdo. Se um texto não couber, corrija a causa (altura fixa, quebra forçada) antes de mudar o tamanho.
- Use os estados do Figma para hover e mantenha foco visível. O tamanho visual pode ser menor que a área de clique. Transições locais em CSS, curtas e só nas propriedades necessárias, desligadas com `prefers-reduced-motion`. View Transitions entre páginas só sob pedido.
- Trate estados vazios, erros e textos longos de acordo com os dados reais, mesmo sem frame para eles.
- Mapeamentos Code Connect e snippets gerados pelo Figma são contexto: converta para Astro e para as convenções do projeto.
