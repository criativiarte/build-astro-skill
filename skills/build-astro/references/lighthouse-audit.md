# Auditoria Lighthouse opcional

## Oferecer

Depois da implementação e de todas as verificações, se o usuário ainda não decidiu, pergunte “Quer que eu rode o Lighthouse nas rotas principais e analise o relatório?” com as opções **Executar auditoria** e **Encerrar sem auditoria** (pergunta interativa ou chat). Prossiga só com aceite. Respeite uma recusa já dada. Sem resposta, entregue com a auditoria como não executada. Desligue previews que não precisem ficar abertos enquanto aguarda.

## Executar

1. Sirva o build de produção local (`npm run preview` no starter; em SSR, o servidor do adapter) e confirme porta, `base` e status das rotas. Escolha uma ou duas rotas alteradas e representativas, sem login. Outra URL só se o usuário autorizar.
2. **Pela CLI (padrão):** com Chrome ou Edge instalados, crie a pasta `.lighthouse/` (a CLI não cria a pasta de saída) e rode para cada rota:

   ```bash
   npx lighthouse <url> --output=json --output-path=.lighthouse/<rota>-mobile.json --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new" --quiet
   ```

   O perfil padrão é mobile. Para desktop, acrescente `--preset=desktop`. Com só o Edge, defina `CHROME_PATH` para o executável dele. O `npx` baixa o pacote `lighthouse` na primeira vez: respeite a aprovação do agente. Não adicione o pacote ao projeto nem ao CI. Deixe `.lighthouse/` fora do versionamento.
3. **Pela interface (alternativa):** se a CLI não encontrar ou não conseguir abrir o navegador (por exemplo `No Chrome installations found` ou `waiting for dynamic debugging port`) e houver controle da interface, abra uma janela privada do navegador habitual do usuário (ou do padrão do sistema), vá à rota, rode **DevTools → Lighthouse** em modo **Navigation**, perfil **Mobile**, e use **Save as JSON**.
4. **Sem nenhum dos dois:** informe a etapa bloqueada e peça ao usuário o JSON exportado pelo painel Lighthouse de um navegador compatível.

## Ler e relatar

- Leia o JSON do disco. Confira `requestedUrl`, a URL final (`finalDisplayedUrl` ou `finalUrl`), `configSettings.formFactor`, `lighthouseVersion`, `runtimeError` e `runWarnings`. Confirme que a página avaliada não é erro nem login.
- Use `categories.*.score` para as notas e `audits` para métricas e achados. Priorize o que a implementação pode corrigir (imagens, fontes, JavaScript, contraste, metadados).
- Relate rota, perfil, notas, principais achados e o caminho do JSON. É medição local de laboratório: compare só em condições equivalentes. A nota de acessibilidade cobre só as verificações automáticas; as manuais do checklist continuam valendo.
- Encerre só os servidores iniciados para a auditoria.

Referências: [Lighthouse CLI](https://github.com/GoogleChrome/lighthouse#using-the-node-cli) · [Lighthouse no DevTools](https://developer.chrome.com/docs/devtools/lighthouse/) · [pontuação de acessibilidade](https://developer.chrome.com/docs/lighthouse/accessibility/scoring/)
