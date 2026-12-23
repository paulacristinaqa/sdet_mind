# Arquitetura da solução

## Decisão resumida

O primeiro MVP será um **monólito modular com worker separado**, API REST
contract-first e PostgreSQL como fonte de verdade. Essa forma reduz custo
operacional, preserva transações e ainda estabelece fronteiras que podem ser
extraídas quando houver evidência de escala ou autonomia de equipa.

```text
Navegador
   |
   v
Next.js web ---- OpenAPI/JSON ---- FastAPI API
                                      |   |
                                      |   +---- PostgreSQL
                                      |
                                      +---- fila durável de jobs
                                                 |
                                                 v
                                           Python worker
                                                 |
                                      provedor de modelo (porta)
```

O worker nunca grava alterações de domínio diretamente a partir da saída de um
modelo. Ele grava uma `Suggestion`; uma `Decision` humana é necessária, e a
aplicação da decisão é um comando separado e auditável.

## Componentes e responsabilidades

| Componente | Tecnologia inicial | Responsabilidade |
| --- | --- | --- |
| `apps/web` | Next.js 16, React, TypeScript | interface, acessibilidade e consumo da API |
| `services/api` | Python, FastAPI, Pydantic | autorização, casos de uso, OpenAPI e auditoria |
| `services/worker` | Python | jobs de análise e adaptadores de modelos |
| `packages/contracts` | OpenAPI e cliente gerado | contrato versionado entre web e API |
| `infra` | Docker Compose e CI | PostgreSQL, execução local e automação |

Versões e bibliotecas adicionais serão fixadas quando o esqueleto do backend for
criado. Redis ou um orquestrador dedicado só será introduzido se a fila baseada
em PostgreSQL deixar de cumprir os requisitos do MVP.

## Módulos de domínio

- `identity_access`: organizações, utilizadores, memberships e RBAC;
- `professional_core`: projetos e contexto ativo;
- `process_inspector`: processos, regras, componentes e relações;
- `quality_intelligence`: requisitos, riscos, testes, execuções, evidências e
  métricas explicáveis;
- `agent_control`: catálogo, execuções, sugestões, decisões e políticas;
- `audit`: eventos imutáveis de segurança e negócio.

Cada módulo expõe casos de uso; módulos consumidores não acessam tabelas internas
de outro módulo. Identificadores públicos são UUIDs. Códigos legíveis como
`REG-001` são únicos apenas dentro do projeto e não substituem o identificador.

## Modelo de dados inicial

Todas as tabelas de negócio carregam `organization_id`, `project_id` quando
aplicável, `created_at`, `updated_at` e controle de concorrência. A relação entre
itens é uma tabela relacional tipada com:

- origem e destino;
- tipo da relação;
- força (`confirmed`, `declared`, `hypothesis`, `insufficient`);
- proveniência, autor e data;
- referência opcional à evidência.

PostgreSQL é suficiente para travessias do MVP com consultas recursivas. Um banco
de grafos será considerado apenas com métricas reais de volume e latência.

## Contratos de API

- prefixo `/api/v1` e erros em `application/problem+json`;
- paginação por cursor em coleções potencialmente grandes;
- `Idempotency-Key` em comandos de execução e decisão;
- `ETag` ou versão do agregado em atualizações concorrentes;
- OpenAPI publicado na CI e cliente TypeScript gerado, sem duplicar tipos à mão;
- endpoints de saúde separados: `/health/live` e `/health/ready`.

Os primeiros recursos são `projects`, `processes`, `business-rules`, `links`,
`quality-metrics`, `agent-runs`, `suggestions` e `decisions`.

## Segurança e privacidade

- OIDC/OAuth 2.1 na borda; modo de identidade local somente em desenvolvimento
  e nunca ativado por padrão em produção;
- RBAC verificado nos casos de uso e isolamento por organização em toda consulta;
- segredos exclusivamente por variáveis/secret store, com `.env.example` sem
  valores reais;
- logs estruturados sem conteúdo de evidências, tokens ou prompts sensíveis;
- anexos fora do banco, com hash, metadados e URL temporária;
- allowlist de tipos/tamanho e varredura antes de disponibilizar anexos;
- fixtures e demonstrações exclusivamente sintéticas.

## Observabilidade

Cada requisição, job e decisão recebe `correlation_id`. Logs são estruturados e
incluem duração, resultado e organização de forma pseudonimizada. Métricas mínimas:
latência/erro da API, profundidade/idade da fila, duração/custo estimado do agente
e contagem de sugestões por decisão. OpenTelemetry é a interface prevista, sem
obrigar um fornecedor no MVP.

## Implantação inicial

Web, API e worker são artefatos separados, promovidos pelo mesmo commit. Migrações
rodam como job único antes da API. Ambientes `local`, `preview` e `production`
usam configuração externa. Backups e restauração do PostgreSQL devem ser
ensaiados antes de dados não descartáveis.

## Restrições conhecidas

- A aplicação web atual usa fontes remotas via `next/font/google`; um build limpo
  sem rede pode falhar (observado na baseline) e deve migrar para fonte local.
- O protótipo HTML é uma referência navegável, não a fonte de contratos ou regras.
- Não há backend, CI, testes automatizados ou autenticação implementados ainda.

## Próximas decisões

- provedor OIDC e estratégia de ambientes;
- biblioteca de jobs PostgreSQL após spike curto;
- política de retenção de evidências e auditoria;
- limites de custo, tempo e ferramentas permitidas por agente.
