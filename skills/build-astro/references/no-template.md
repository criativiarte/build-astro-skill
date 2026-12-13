# Site sem template

Use só quando pedirem explicitamente um site sem o Astro Starter ou quando o projeto não for baseado nele e for preciso escolher versões.

## Escolher a stack

1. Sem versão definida, consulte o registro e as [versões oficiais do Astro](https://docs.astro.build/en/upgrade-astro/). Use a versão estável mais recente compatível com o Node da hospedagem e com as `peerDependencies` do checker e das integrações. Se uma versão exigida for incompatível, apresente o conflito.
2. Deixe o Astro resolver o Vite. Adicione Vite direto só quando uma integração exigir. Não use overrides para esconder incompatibilidades.
3. Use `astro/tsconfigs/strict` e `astro check` com `@astrojs/check` e TypeScript em `devDependencies`. Escolha a versão de TypeScript que o checker suporta.
4. Siga a mesma organização do starter: `src/pages`, `src/layouts`, `src/components/<domínio>`, `src/assets`, `src/content`, `src/styles`, `src/utils`, Tailwind v4 com tokens no `@theme`, `Container` compartilhado e as [convenções Astro](astro-conventions.md).

## Referência verificada em dezembro de 2026

Confirme na versão efetivamente instalada; estes dados envelhecem.

- A versão estável é a 7.5.1. Astro 7.4.13 exige Node `>=22.23.4` e usa Vite `^8.3.8` (Rolldown) e compilador Rust. Em migração, confira markup inválido, espaçamento inline e o processador Markdown. [Manifesto](https://registry.npmjs.org/astro/7.4.13) · [Migração para Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/)
- TypeScript 7 é estável, mas `@astrojs/check` 0.9.12, a versão mais recente, suporta TS 5/6. Use TS 6.x com esse checker até haver suporte. [Verificação de tipos](https://docs.astro.build/en/guides/typescript/)
- `astro preview --background` inicia o preview em segundo plano; `astro preview status`, `logs` e `stop` o controlam.
