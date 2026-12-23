# SDET Mind

Plataforma de **Business Quality Intelligence**, **Quality Engineering** e
**Agentic Engineering**. O produto conecta processos, regras de negócio,
requisitos, riscos, testes e evidências, mantendo decisões de agentes sob
controle humano.

> Estado atual: fundação do primeiro MVP. Todo dado de demonstração deve ser
> sintético; dados confidenciais de empresas reais são proibidos no repositório.

## Primeiro MVP

- Professional Core
- Quality Intelligence
- Business Process Inspector
- Agent Control Center

## Documentação

- [Escopo do MVP](docs/product/mvp-scope.md)
- [Arquitetura da solução](docs/architecture/README.md)
- [ADR 0001 — monólito modular](docs/architecture/adr/0001-modular-monolith.md)
- [Estratégia de qualidade](docs/quality/testing-strategy.md)
- [Acordo de trabalho](docs/delivery/working-agreement.md)
- [Backlog do Sprint 1](docs/delivery/sprint-01-backlog.md)

## Estrutura atual

```text
apps/web/       aplicação web Next.js
docs/           produto, arquitetura, qualidade e entrega
```

A estrutura alvo adicionará `services/api`, `services/worker`,
`packages/contracts` e `infra` de forma incremental, somente quando as histórias
do backlog exigirem.

## Desenvolvimento local

```powershell
cd apps/web
npm.cmd install
npm.cmd run lint
npm.cmd run dev
```

O build de produção precisa ser reproduzível sem acesso externo. A dependência
atual de `next/font/google` será substituída por fonte local no Sprint 1.
