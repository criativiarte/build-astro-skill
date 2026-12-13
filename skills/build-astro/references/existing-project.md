# Projetos existentes

Use nos modos Alterar e Revisar.

## Entender antes de mudar

- Localize o pacote certo (em monorepos, o que atende à rota pedida) e leia as instruções do projeto (`AGENTS.md`, README, contribuição). Parta de `package.json`, lockfile, configuração do Astro e Node do CI ou da hospedagem. Preserve versões, gerenciador, adapter, CSS e modo de renderização. Migração só quando pedida, consultando os guias de cada versão major.
- Se o projeto veio do Astro Starter, as convenções de [Starter](starter.md#adaptar-a-fundação) valem também aqui.
- Antes de uma mudança ampla, rode as verificações existentes para separar falhas preexistentes das novas.
- No modo Alterar, exportações e índices do design vão para `.figma/`; no modo Revisar, para uma pasta temporária fora do projeto. Se o `.gitignore` do projeto não cobrir essa pasta, não a versione (adicione ao índice só os arquivos da tarefa) e mencione isso na entrega, sem editar o `.gitignore` fora do pedido.
- O `check-site.mjs` foi feito para o starter: num projeto que não veio dele, use só os achados que se aplicam (`<img>` cru, assets sem uso, valores soltos).

## Mapear o que preservar

- Localize layouts, componentes, CMS, Content Collections, busca, filtros, paginação, rotas e slugs, SEO, assets, integrações e renderização ligados ao escopo. Confira os consumidores antes de mudar props, schemas, URLs ou contratos públicos.
- Reutilize o que atende. Reestilize ou componha quando o comportamento for o mesmo. Use uma adaptação pequena quando o design pedir outra apresentação. Crie componente novo só sem equivalente adequado. Preserve a estrutura de pastas e o CSS existentes quando isso evitar migração.
- Preserve comportamentos que o frame omite: filtros, mensagens de erro, navegação por teclado. Se o design pedir funcionalidade sem backend ou dados, implemente só a apresentação combinada e registre o que falta.
- Adapters, endpoints, consultas, autenticação, analytics e deploy ficam fora do escopo, salvo pedido.
- Preserve a grade e a API do `Container` existentes. Mude larguras só sob pedido.

## Revisão contra o Figma

- Preserve a ordem das seções, a organização interna e o posicionamento geral do site atual. No escopo, ajuste tamanho, espaçamento, alinhamento, contraste e tipografia pela [fidelidade crítica](design.md#fidelidade-crítica).
- Reordenar seções, mudar a hierarquia ou mover um elemento de área exige consulta. Siga com os ajustes independentes enquanto isso. Adaptar a mesma composição a telas estreitas não conta como mudança de estrutura.
- No modo Revisar, cada achado traz local, evidência (frame, medida, captura), impacto e a menor correção.
