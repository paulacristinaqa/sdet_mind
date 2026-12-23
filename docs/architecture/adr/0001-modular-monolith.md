# ADR 0001: monólito modular com worker separado

- Status: proposto
- Data: 2026-12-23
- Decisores: Product Owner, Solution Architect, Backend/Infra e Frontend/QA

## Contexto

O MVP cruza dados transacionais de processos e qualidade e precisa manter
autorização, rastreabilidade e decisões humanas consistentes. A carga e os limites
de escala ainda são desconhecidos. Agentes, por outro lado, executam de forma
assíncrona, têm latência variável e precisam de limites próprios.

## Decisão

Implementar a API como monólito modular em FastAPI, persistindo em PostgreSQL, e
executar jobs de agentes num processo worker separado. Os módulos comunicam por
casos de uso e eventos internos. Web e API comunicam por OpenAPI versionado.

## Consequências

### Positivas

- transações e isolamento entre organizações são mais simples de verificar;
- um único esquema facilita rastreabilidade e métricas no MVP;
- menos infraestrutura para operar e testar;
- worker isola falhas e escala de agentes sem antecipar microserviços.

### Negativas

- disciplina de fronteiras precisa de testes arquiteturais;
- implantação da API continua conjunta entre módulos;
- jobs longos exigem idempotência e recuperação explícitas.

## Alternativas consideradas

- **Microserviços por capacidade:** rejeitados agora por custo operacional e
  ausência de dados de escala.
- **Backend dentro do Next.js:** rejeitado porque processamento assíncrono,
  domínio e ecossistema de agentes em Python pedem um ciclo independente.
- **Banco de grafos como fonte primária:** rejeitado; relações do MVP cabem em
  PostgreSQL e precisam de consistência transacional.

## Gatilhos para revisão

Revisar a decisão se um módulo exigir implantação independente frequente, houver
contenção comprovada, requisitos regulatórios de isolamento físico ou consultas
de grafo não atingirem o objetivo de latência após otimização mensurada.
