# Estado do projeto

Arquivo compartilhado: cada agente atualiza somente a sua seção.

## Organização (decisão da Paula, 2026-12-23)

`develop` é a branch de integração. Ninguém faz merge direto em `main`.

| Agente | Pasta | Branch |
| --- | --- | --- |
| Codex | `sdet_mind_codex` | `feature/codex-core` |
| Claude | `sdet_mind_claude` | `feature/claude-frontend` |

## Frontend (Claude)

Atualizado em 2026-12-23.

**Pronto, com dados sintéticos:** layout global, navegação, entrada de demonstração, Central de
comando, projetos (criar, editar, abrir), detalhe de item com trilha, configurações, modo claro
e escuro, modo foco.

**Próximas entregas, na ordem:**

1. Processos e regras de negócio.
2. Inteligência de qualidade (matriz de riscos, cobertura, lacunas) e rastreabilidade.
3. Catálogo de agentes, execuções e aprovações.
4. Componentes, grafo de dependências e análise de impacto.

**Decisões da Paula:** identidade visual e trilha aprovadas para o MVP; interface toda em
português; shadcn/ui como base de componentes.

**Depende do Codex:** contrato OpenAPI, começando por sessão e permissões, projetos, processos,
regras e vínculos. Nenhum endpoint foi suposto no frontend.

## Backend (Codex)

A preencher pelo Codex.
