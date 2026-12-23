# apps/web

Frontend da Professional Suite: Next.js, React, TypeScript, Tailwind CSS e shadcn/ui.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Verificação | Comando |
| --- | --- |
| Tipos | `npm run typecheck` |
| Lint | `npm run lint` |
| Componentes e domínio | `npm test` |
| E2E e acessibilidade | `npx playwright install chromium` (uma vez), `npm run build` e `npm run test:e2e` |

## Dados

Não há API nem contrato OpenAPI. Todas as telas leem de `src/lib/data/gateway.ts`, que hoje
responde com as fixtures sintéticas de `src/lib/data/fixtures.ts`. Quando o contrato for
publicado, a interface `Gateway` ganha uma implementação HTTP com tipos gerados do OpenAPI.

A entrada não autentica ninguém: escolhe um perfil de demonstração, guardado na aba.
As permissões na interface não substituem a autorização no servidor.

## Organização

- `src/app/(app)`: telas dentro do layout global.
- `src/components/shell`: navegação, projeto ativo, tema e modo foco.
- `src/components/quality`: trilha, estado do vínculo e cobertura.
- `src/components/ui`: componentes do shadcn/ui, ajustados ao sistema visual.
- `src/lib/domain.ts`: modelo de tela e cálculo dos indicadores.
- `src/lib/navigation.ts`: módulos e estado de cada um (disponível, em breve, planejado).
