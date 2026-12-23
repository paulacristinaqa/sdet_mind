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
- [Runbook local do backend](docs/delivery/local-runbook.md)

## Estrutura atual

```text
services/api/   API FastAPI
apps/web/       aplicação web Next.js (integrada pela branch de frontend)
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

## Backend local

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn sdet_mind_api.main:app --reload
```

Consulte o runbook para iniciar o PostgreSQL e executar os quality gates.
