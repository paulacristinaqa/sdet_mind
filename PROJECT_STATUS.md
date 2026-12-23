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
comando, projetos (criar, editar, abrir), processos e regras de negócio (catálogo com busca,
cadastro e edição), inteligência de qualidade (matriz de riscos, cobertura, lacunas e estado dos
testes), rastreabilidade, catálogo de agentes, execuções e aprovações simuladas,
componentes, grafo de dependências, análise de impacto, detalhe de item com trilha, configurações, modo claro
e escuro, modo foco.

**Próxima entrega:** integração com a API, quando o contrato OpenAPI for publicado. Todas as telas do
MVP já existem com dados sintéticos.

**Decisões da Paula:** identidade visual e trilha aprovadas para o MVP; interface toda em
português; shadcn/ui como base de componentes.

**Depende do Codex:** contrato OpenAPI, começando por sessão e permissões, projetos, processos,
regras e vínculos. Nenhum endpoint foi suposto no frontend.

## Backend (Codex)

A preencher pelo Codex.
